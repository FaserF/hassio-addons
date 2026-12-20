/* ==========================================================================
   Antigravity Mobile for Home Assistant — WebSocket ACP Client & UI
   Ingress-safe relative paths (./ws, ./terminal/)
   ========================================================================== */

(() => {
  'use strict';

  const $ = (id) => document.getElementById(id);

  const els = {
    appShell: $('app'),
    drawer: $('drawer'),
    drawerBackdrop: $('drawer-backdrop'),
    btnOpenDrawer: $('btn-open-drawer'),
    btnCloseDrawer: $('btn-close-drawer'),
    btnNewChat: $('btn-new-chat'),
    btnTopNew: $('btn-top-new'),
    btnTopRename: $('btn-top-rename'),
    btnTopGit: $('btn-top-git'),
    gitBadge: $('git-badge'),
    btnVisitRemote: $('btn-visit-remote'),
    hostSwitchBtn: $('host-switch-btn'),
    hostSwitchLabel: $('host-switch-label'),
    pillHost: $('pill-host'),
    emptyTitle: $('empty-title'),
    emptySubtitle: $('empty-subtitle'),
    emptyHaChips: $('empty-ha-chips'),
    gitModal: $('git-modal'),
    gitModalBody: $('git-modal-body'),
    btnCloseGit: $('btn-close-git'),
    btnRefreshGit: $('btn-refresh-git'),
    btnOpenVscode: $('btn-open-vscode'),
    btnOpenPaseo: $('btn-open-paseo'),
    btnRefreshSessions: $('btn-refresh-sessions'),
    sessionSearch: $('session-search'),
    sessionsList: $('sessions-list'),
    agentVersion: $('agent-version'),
    btnOpenHub: $('btn-open-hub'),
    btnOpenTerminal: $('btn-open-terminal'),
    btnOpenSettings: $('btn-open-settings'),
    settingsRowMeta: $('settings-row-meta'),
    settingsView: $('settings-view'),
    settingsScroll: $('settings-scroll'),
    settingsBody: $('settings-body'),
    settingsTitle: $('settings-title'),
    btnSettingsBack: $('btn-settings-back'),
    settingsBackLabel: $('settings-back-label'),
    btnSettingsDone: $('btn-settings-done'),
    loginModal: $('login-modal'),
    btnCloseLogin: $('btn-close-login'),
    loginLoading: $('login-loading'),
    loginBody: $('login-body'),
    loginOpenLink: $('login-open-link'),
    btnCopyLoginUrl: $('btn-copy-login-url'),
    btnNewLoginUrl: $('btn-new-login-url'),
    loginUrlRaw: $('login-url-raw'),
    loginCodeInput: $('login-code-input'),
    btnSubmitLoginCode: $('btn-submit-login-code'),
    loginError: $('login-error'),
    infoModal: $('info-modal'),
    infoModalTitle: $('info-modal-title'),
    infoModalBody: $('info-modal-body'),
    btnCloseInfo: $('btn-close-info'),
    btnRefreshInfo: $('btn-refresh-info'),
    chatView: $('chat-view'),
    terminalView: $('terminal-view'),
    terminalFrame: $('terminal-frame'),
    btnBackChat: $('btn-back-chat'),
    btnReloadTerminal: $('btn-reload-terminal'),
    hubView: $('hub-view'),
    hubFrame: $('hub-frame'),
    btnBackChatHub: $('btn-back-chat-hub'),
    btnReloadHub: $('btn-reload-hub'),
    connDot: $('conn-dot'),
    chatTitle: $('chat-title'),
    pillModel: $('pill-model'),
    pillMode: $('pill-mode'),
    statusBanner: $('status-banner'),
    statusBannerText: $('status-banner-text'),
    statusBannerActions: $('status-banner-actions'),
    messagesScroll: $('messages-scroll'),
    emptyState: $('empty-state'),
    timeline: $('timeline'),
    permissionsSlot: $('permissions-slot'),
    bgActivitySlot: $('bg-activity-slot'),
    typingIndicator: $('typing-indicator'),
    typingLabel: $('typing-label'),
    btnScrollBottom: $('btn-scroll-bottom'),
    slashPopover: $('slash-popover'),
    queuePreview: $('queue-preview'),
    attachmentsPreview: $('attachments-preview'),
    fileInput: $('file-input'),
    btnAttach: $('btn-attach'),
    btnSlash: $('btn-slash'),
    btnMic: $('btn-mic'),
    voiceStatusBar: $('voice-status-bar'),
    voiceStatusLang: $('voice-status-lang'),
    btnVoicePause: $('btn-voice-pause'),
    promptInput: $('prompt-input'),
    btnSend: $('btn-send'),
    btnStop: $('btn-stop'),
    toast: $('toast'),
  };

  const state = {
    ws: null,
    wsConnected: false,
    reconnectTimer: null,
    reconnectAttempt: 0,
    acpConnected: false,
    sessionId: null,
    title: 'New Chat',
    isRunning: false,
    modes: {},
    allowTurbo: false,
    turboMode: false,
    configOptions: [],
    availableCommands: [],
    usage: {},
    timeline: [],
    timelineOffset: 0,
    timelineTotal: 0,
    loadingOlderHistory: false,
    queuedPrompts: [],
    backgroundActivities: [],
    bgTickTimer: null,
    pendingPermissions: [],
    sessions: [],
    runningSessionIds: [],
    waitingSessionIds: [],
    unreadSessionIds: [],
    slashItems: [],
    slashIndex: 0,
    activeInfoCommand: null,
    openSessionMenuId: null,
    renamingSessionId: null,
    confirmDeleteSessionId: null,
    confirmDeleteTimer: null,
    deletingSessionId: null,
    attachments: [],
    autoScroll: true,
    terminalLoaded: false,
    login: { active: false, status: 'idle', url: '', error: '' },
    authRequired: false,
    agentVersion: '',
    settings: {
      page: null,
      data: null,
      usage: null,
      usageLoading: false,
      busy: {},
      confirmKey: null,
      confirmTimer: null,
      notice: null,
      addonChanged: false,
    },
  };

  // Modular UI subsystems (loaded via ./static/js/*.js before app.js)
  const themes = window.AgThemes;
  const { BG_ACTIVITY_ICONS, initSafeArea, getThemePreference, activeUiTheme, uiLabel, initTheme } =
    themes;
  const markdown = window.AgMarkdown;
  const { escapeHtml, renderMarkdown } = markdown;
  const voiceApi = window.AgVoice;

  let voice = null;
  let artifacts = null;
  let settingsCtrl = null;

  function setUiTheme(id) {
    themes.setUiTheme(id, () => {
      renderControls();
      renderSessions();
      renderTimeline();
      renderPermissions();
      renderBackgroundActivities();
      renderQueue();
    });
  }

  function wireCopyButtons(root) {
    markdown.wireCopyButtons(root, { showToast, onOpenArtifact: openArtifactDetail });
  }

  function openArtifactsModal(sessionId) {
    if (artifacts) artifacts.openList(sessionId);
  }

  function openArtifactDetail(name, sessionId) {
    if (artifacts) artifacts.openDetail(name, sessionId);
  }

  function renderArtifactsList(msg) {
    if (artifacts) artifacts.renderList(msg);
  }

  function renderArtifactContent(art) {
    if (artifacts) artifacts.renderContent(art);
  }

  function openSettings(page = 'index') {
    if (settingsCtrl) settingsCtrl.openSettings(page);
  }

  function closeSettingsView(opts) {
    if (settingsCtrl) settingsCtrl.closeSettingsView(opts);
  }

  function settingsGoBack() {
    if (settingsCtrl) settingsCtrl.settingsGoBack();
  }

  function requestSettingsUsage() {
    if (settingsCtrl) settingsCtrl.requestSettingsUsage();
  }

  function renderSettings() {
    if (settingsCtrl) settingsCtrl.renderSettings();
  }

  // ========================================================================
  // Toast & Banners
  // ========================================================================

  let toastTimer = null;
  function showToast(msg) {
    els.toast.textContent = msg;
    els.toast.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => els.toast.classList.add('hidden'), 2400);
  }

  window.__agyShowToast = showToast;
  window.__agyStartLogin = () => {
    if (els.loginModal) els.loginModal.classList.remove('hidden');
    sendWS({ type: 'start_login' });
  };

  function showBanner(text, { isError = false, actions = [] } = {}) {
    els.statusBannerText.textContent = text;
    els.statusBanner.classList.toggle('error', isError);
    els.statusBannerActions.innerHTML = '';
    actions.forEach((act) => {
      const btn = document.createElement('button');
      btn.className = 'secondary-btn compact';
      btn.textContent = act.label;
      btn.addEventListener('click', act.onClick);
      els.statusBannerActions.appendChild(btn);
    });
    els.statusBanner.classList.remove('hidden');
  }

  function hideBanner() {
    els.statusBanner.classList.add('hidden');
  }

  // ========================================================================
  // Drawer & Terminal View Switching
  // ========================================================================

  const DESKTOP_SIDEBAR_KEY = 'ag_desktop_sidebar_collapsed';
  const desktopMQ = window.matchMedia('(min-width: 960px)');

  function setDesktopSidebarCollapsed(collapsed) {
    if (!els.appShell) return;
    els.appShell.classList.toggle('sidebar-collapsed', collapsed);
    try {
      localStorage.setItem(DESKTOP_SIDEBAR_KEY, collapsed ? '1' : '0');
    } catch (_) {}
  }

  try {
    if (localStorage.getItem(DESKTOP_SIDEBAR_KEY) === '1' && els.appShell) {
      els.appShell.classList.add('sidebar-collapsed');
    }
  } catch (_) {}

  function openDrawer() {
    if (desktopMQ.matches) {
      setDesktopSidebarCollapsed(false);
    } else {
      els.drawer.classList.add('open');
      els.drawerBackdrop.classList.add('open');
    }
    if (state.wsConnected) sendWS({ type: 'list_sessions' });
  }

  function toggleDrawer() {
    if (desktopMQ.matches) {
      const nextCollapsed = !(els.appShell && els.appShell.classList.contains('sidebar-collapsed'));
      setDesktopSidebarCollapsed(nextCollapsed);
      if (!nextCollapsed && state.wsConnected) sendWS({ type: 'list_sessions' });
      return;
    }
    openDrawer();
  }

  function clearDeleteConfirm() {
    if (state.confirmDeleteTimer) {
      clearTimeout(state.confirmDeleteTimer);
      state.confirmDeleteTimer = null;
    }
    state.confirmDeleteSessionId = null;
  }

  function clearSessionRowStates() {
    clearDeleteConfirm();
    state.openSessionMenuId = null;
    state.renamingSessionId = null;
  }

  function closeDrawer() {
    clearSessionRowStates();
    els.drawer.classList.remove('open');
    els.drawerBackdrop.classList.remove('open');
  }

  els.btnOpenDrawer.addEventListener('click', toggleDrawer);
  els.btnCloseDrawer.addEventListener('click', closeDrawer);
  els.drawerBackdrop.addEventListener('click', closeDrawer);
  els.pillModel.addEventListener('click', () => openSettings('session'));
  els.pillMode.addEventListener('click', () => openSettings('session'));

  function openTerminalView() {
    closeDrawer();
    closeSettingsView({ silent: true });
    if (els.hubView) els.hubView.classList.add('hidden');
    els.chatView.classList.add('hidden');
    els.terminalView.classList.remove('hidden');
    if (!state.terminalLoaded) {
      els.terminalFrame.src = './terminal/';
      state.terminalLoaded = true;
    }
  }

  function closeTerminalView() {
    els.terminalView.classList.add('hidden');
    els.chatView.classList.remove('hidden');
  }

  function openHubView() {
    if (!els.hubView || !els.hubFrame) return;
    closeDrawer();
    closeSettingsView({ silent: true });
    els.terminalView.classList.add('hidden');
    els.chatView.classList.add('hidden');
    els.hubView.classList.remove('hidden');
    if (!state.hubLoaded) {
      els.hubFrame.src = './hub/';
      state.hubLoaded = true;
    }
  }

  function closeHubView() {
    if (!els.hubView) return;
    els.hubView.classList.add('hidden');
    els.chatView.classList.remove('hidden');
  }

  els.btnOpenTerminal.addEventListener('click', openTerminalView);
  const btnTopTerminal = $('btn-top-terminal');
  if (btnTopTerminal) btnTopTerminal.addEventListener('click', openTerminalView);
  els.btnBackChat.addEventListener('click', closeTerminalView);
  els.btnReloadTerminal.addEventListener('click', () => {
    els.terminalFrame.src = './terminal/?t=' + Date.now();
    state.terminalLoaded = true;
  });
  if (els.btnOpenHub) els.btnOpenHub.addEventListener('click', openHubView);
  if (els.btnBackChatHub) els.btnBackChatHub.addEventListener('click', closeHubView);
  if (els.btnReloadHub && els.hubFrame) {
    els.btnReloadHub.addEventListener('click', () => {
      els.hubFrame.src = './hub/?t=' + Date.now();
      state.hubLoaded = true;
    });
  }

  // ========================================================================
  // Native Google OAuth Sign-In Modal
  // ========================================================================

  function startGoogleLogin() {
    closeDrawer();
    els.loginModal.classList.remove('hidden');
    els.loginLoading.classList.remove('hidden');
    els.loginBody.classList.add('hidden');
    els.loginError.classList.add('hidden');
    els.loginCodeInput.value = '';
    sendWS({ type: 'start_login' });
  }

  function closeLoginModal() {
    els.loginModal.classList.add('hidden');
    if (state.login && state.login.active) {
      sendWS({ type: 'cancel_login' });
    }
  }

  function applyLoginState(login) {
    if (!login) return;
    const prevStatus = state.login?.status;
    state.login = login;

    if (login.status === 'success') {
      els.loginModal.classList.add('hidden');
      hideBanner();
      if (prevStatus !== 'success') {
        showToast('Signed in to Google Antigravity!');
      }
      return;
    }

    if (login.active || login.status === 'error') {
      els.loginModal.classList.remove('hidden');
    }

    const hasUrl = Boolean(login.url);
    els.loginLoading.classList.toggle('hidden', hasUrl || login.status === 'error');
    els.loginBody.classList.toggle('hidden', !hasUrl);

    if (hasUrl) {
      let safeHref = '';
      try {
        const parsedUrl = new URL(login.url);
        if (parsedUrl.protocol === 'https:') {
          safeHref = parsedUrl.toString();
        }
      } catch (_) {
        safeHref = '';
      }
      if (safeHref) {
        els.loginOpenLink.href = safeHref;
      } else {
        els.loginOpenLink.removeAttribute('href');
      }
      els.loginUrlRaw.value = login.url;
    }

    const verifying = login.status === 'verifying';
    els.btnSubmitLoginCode.disabled = verifying;
    els.btnSubmitLoginCode.textContent = verifying ? 'Verifying…' : 'Complete Sign-In';

    if (login.error) {
      els.loginError.textContent = login.error;
      els.loginError.classList.remove('hidden');
    } else {
      els.loginError.classList.add('hidden');
    }
  }

  async function copyTextFallback(text) {
    if (!text) return false;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch {
      // fall through to execCommand fallback for plain-HTTP LAN Ingress
    }
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch {
      return false;
    }
  }

  els.btnCloseLogin.addEventListener('click', closeLoginModal);
  els.btnNewLoginUrl.addEventListener('click', startGoogleLogin);
  els.btnCopyLoginUrl.addEventListener('click', async () => {
    const ok = await copyTextFallback(state.login?.url || els.loginUrlRaw.value);
    showToast(ok ? 'Sign-in link copied!' : 'Select the URL box below to copy');
  });
  els.loginUrlRaw.addEventListener('focus', () => els.loginUrlRaw.select());
  els.btnSubmitLoginCode.addEventListener('click', () => {
    const code = els.loginCodeInput.value.trim();
    if (!code) {
      showToast('Paste the authorization code or callback URL first');
      return;
    }
    sendWS({ type: 'submit_login_code', code });
  });
  els.loginCodeInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      els.btnSubmitLoginCode.click();
    }
  });

  // ========================================================================
  // WebSocket Connection (Ingress-Relative ./ws)
  // ========================================================================

  function getSelectedServerId() {
    return localStorage.getItem('agy_selected_server') || 'local';
  }

  function apiPath(rel) {
    const sid = getSelectedServerId();
    const clean = String(rel || '').replace(/^\.\//, '');
    return sid && sid !== 'local' ? `./proxy/${encodeURIComponent(sid)}/${clean}` : `./${clean}`;
  }
  window.__agyApiPath = apiPath;

  function getWebSocketURL() {
    const url = new URL(apiPath('ws'), window.location.href);
    url.protocol = url.protocol === 'https:' ? 'wss:' : 'ws:';
    return url.toString();
  }

  function applyHostLabels() {
    const list = state.servers || [];
    const cur = list.find((s) => s.id === getSelectedServerId()) || list[0];
    const name = cur ? cur.name : 'Local';
    if (els.hostSwitchLabel) els.hostSwitchLabel.textContent = name;
    if (els.pillHost) els.pillHost.textContent = name;
  }

  function openServerPickerModal(servers) {
    const overlay = document.createElement('div');
    overlay.style.cssText =
      'position:fixed;inset:0;z-index:9999;background:rgba(10,14,20,0.88);display:flex;align-items:center;justify-content:center;padding:16px;';
    const card = document.createElement('div');
    card.style.cssText =
      'background:#161b22;border:1px solid #30363d;border-radius:12px;max-width:440px;width:100%;padding:20px;color:#e6edf3;font-family:inherit;';
    const hdr = document.createElement('div');
    hdr.style.cssText =
      'display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;';
    const title = document.createElement('h3');
    title.textContent = 'Select Antigravity Host';
    title.style.margin = '0';
    const closeX = document.createElement('button');
    closeX.type = 'button';
    closeX.textContent = '×';
    closeX.style.cssText =
      'background:none;border:none;color:#8b949e;font-size:20px;cursor:pointer;';
    closeX.addEventListener('click', () => overlay.remove());
    hdr.append(title, closeX);
    card.appendChild(hdr);

    const activeId = getSelectedServerId();
    servers.forEach((srv) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      const activeMark = srv.id === activeId ? '✓ ' : '';
      btn.textContent = `${activeMark}${srv.name}${srv.is_local ? ' (Local)' : ' (Cluster / Remote)'}${srv.is_online ? '' : ' · Offline'}`;
      btn.style.cssText =
        'display:block;width:100%;text-align:left;padding:10px 12px;margin:6px 0;border-radius:8px;border:1px solid #30363d;background:#0d1117;color:#e6edf3;cursor:pointer;';
      btn.addEventListener('click', () => {
        localStorage.setItem('agy_selected_server', srv.id);
        overlay.remove();
        applyHostLabels();
        loadCapabilities();
        if (state.ws) {
          try {
            state.ws.close();
          } catch (_) {}
          state.ws = null;
        }
        connectWS();
      });
      card.appendChild(btn);
    });
    overlay.appendChild(card);
    document.body.appendChild(overlay);
  }

  async function initServerSelector(forceOpen = false) {
    try {
      const resp = await fetch('./api/servers', { cache: 'no-store' });
      if (!resp.ok) return;
      const data = await resp.json();
      const servers = Array.isArray(data.servers) ? data.servers : [];
      state.servers = servers;
      applyHostLabels();
      if (forceOpen && servers.length) {
        openServerPickerModal(servers);
        return;
      }
      const current = getSelectedServerId();
      if (!servers.some((s) => s.id === current)) {
        localStorage.setItem('agy_selected_server', 'local');
        applyHostLabels();
      }
    } catch (_) {}
  }

  async function loadCapabilities() {
    try {
      const resp = await fetch(apiPath('api/capabilities'), { cache: 'no-store' });
      if (!resp.ok) return;
      const caps = await resp.json();
      state.capabilities = caps;
      if (els.agentVersion && caps.changelog_url) {
        els.agentVersion.href = caps.changelog_url;
      }
      const hasHa = Boolean(caps.ha_access);
      if (els.emptyTitle) {
        els.emptyTitle.textContent = hasHa ? 'Antigravity for Home Assistant' : 'Antigravity';
      }
      if (els.emptySubtitle) {
        els.emptySubtitle.textContent = hasHa
          ? 'Ask about your smart home, build automations, inspect logs, or edit YAML — built for mobile.'
          : 'Ask anything, inspect code, or run tasks across your workspace.';
      }
      if (els.emptyHaChips) {
        els.emptyHaChips.classList.toggle('hidden', !hasHa);
      }
      const comps = caps.companions || {};
      if (els.btnOpenVscode) {
        els.btnOpenVscode.classList.toggle('hidden', !comps.vscode);
      }
      if (els.btnOpenPaseo) {
        els.btnOpenPaseo.classList.toggle('hidden', !comps.paseo);
      }
    } catch (_) {}
  }

  async function refreshGitBadge() {
    if (!els.gitBadge) return;
    try {
      const resp = await fetch(apiPath('api/git/status'), { cache: 'no-store' });
      if (!resp.ok) return;
      const d = await resp.json();
      const cnt = Array.isArray(d.files) ? d.files.length : 0;
      els.gitBadge.textContent = String(cnt);
      els.gitBadge.classList.toggle('hidden', cnt === 0);
    } catch (_) {}
  }

  async function openGitModal() {
    if (!els.gitModal || !els.gitModalBody) return;
    els.gitModal.classList.remove('hidden');
    els.gitModalBody.textContent = 'Loading git status…';
    try {
      const resp = await fetch(apiPath('api/git/status'), { cache: 'no-store' });
      const st = await resp.json();
      els.gitModalBody.innerHTML = '';
      if (!st.is_repo) {
        const p = document.createElement('p');
        p.textContent = 'Workspace is not a Git repository.';
        els.gitModalBody.appendChild(p);
        return;
      }
      const hdr = document.createElement('p');
      hdr.textContent = `Branch: ${st.branch || 'HEAD'} · ${st.files.length} changed file(s)`;
      els.gitModalBody.appendChild(hdr);
      if (!st.files.length) {
        const clean = document.createElement('p');
        clean.className = 'modal-muted';
        clean.textContent = 'Working tree clean.';
        els.gitModalBody.appendChild(clean);
        return;
      }
      const pre = document.createElement('pre');
      pre.className = 'git-diff-pre';
      pre.textContent = 'Select a file above to inspect its diff.';
      st.files.forEach((f) => {
        const row = document.createElement('div');
        row.style.cssText =
          'display:flex;align-items:center;gap:8px;padding:6px 0;border-bottom:1px solid var(--border);';
        const nameBtn = document.createElement('button');
        nameBtn.type = 'button';
        nameBtn.className = 'text-btn';
        nameBtn.style.cssText = 'flex:1;text-align:left;font-family:var(--mono,monospace);';
        nameBtn.textContent = `[${f.index}${f.working}] ${f.path}`;
        nameBtn.addEventListener('click', async () => {
          pre.textContent = 'Loading diff…';
          const dr = await fetch(
            apiPath(
              `api/git/diff?path=${encodeURIComponent(f.path)}&staged=${f.staged ? '1' : '0'}`
            )
          );
          const dd = await dr.json();
          pre.textContent = dd.diff || dd.error || '(no diff output)';
        });
        const stageBtn = document.createElement('button');
        stageBtn.type = 'button';
        stageBtn.className = 'text-btn';
        stageBtn.textContent = f.staged ? 'Unstage' : 'Stage';
        stageBtn.addEventListener('click', async () => {
          await fetch(apiPath('api/git/stage'), {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ path: f.path, unstage: Boolean(f.staged) }),
          });
          openGitModal();
        });
        const discBtn = document.createElement('button');
        discBtn.type = 'button';
        discBtn.className = 'text-btn';
        discBtn.textContent = 'Discard';
        discBtn.addEventListener('click', async () => {
          if (!window.confirm(`Discard changes in ${f.path}?`)) return;
          await fetch(apiPath('api/git/discard'), {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ path: f.path }),
          });
          openGitModal();
        });
        row.append(nameBtn, stageBtn, discBtn);
        els.gitModalBody.appendChild(row);
      });
      els.gitModalBody.appendChild(pre);
    } catch (err) {
      els.gitModalBody.textContent = `Failed to load git status: ${err}`;
    }
  }

  if (els.hostSwitchBtn)
    els.hostSwitchBtn.addEventListener('click', () => initServerSelector(true));
  if (els.pillHost) els.pillHost.addEventListener('click', () => initServerSelector(true));
  if (els.btnTopGit) els.btnTopGit.addEventListener('click', openGitModal);
  if (els.btnRefreshGit) els.btnRefreshGit.addEventListener('click', openGitModal);
  if (els.btnCloseGit)
    els.btnCloseGit.addEventListener('click', () => els.gitModal.classList.add('hidden'));
  if (els.btnOpenVscode) {
    els.btnOpenVscode.addEventListener('click', () => {
      const url = ((state.capabilities || {}).companions || {}).vscode?.ingress_url;
      if (url) window.open(url, '_blank', 'noopener,noreferrer');
    });
  }
  if (els.btnOpenPaseo) {
    els.btnOpenPaseo.addEventListener('click', () => {
      const url = ((state.capabilities || {}).companions || {}).paseo?.ingress_url;
      if (url) window.open(url, '_blank', 'noopener,noreferrer');
    });
  }
  if (els.btnVisitRemote) {
    els.btnVisitRemote.addEventListener('click', () => {
      const cur = (state.servers || []).find((s) => s.id === getSelectedServerId());
      const url =
        (cur && cur.visit_url) ||
        (state.capabilities || {}).visit_remote_url ||
        'https://antigravity.google';
      window.open(url, '_blank', 'noopener,noreferrer');
    });
  }
  if (els.btnTopRename) {
    els.btnTopRename.addEventListener('click', () => {
      if (!state.sessionId) {
        showToast('Send a message first to name this chat');
        return;
      }
      const next = window.prompt('Rename conversation:', state.title || '');
      if (next !== null) {
        sendWS({ type: 'rename_session', sessionId: state.sessionId, title: next.trim() });
      }
    });
  }

  initServerSelector(false);
  loadCapabilities();
  refreshGitBadge();

  function connectWS() {
    if (
      state.ws &&
      (state.ws.readyState === WebSocket.OPEN || state.ws.readyState === WebSocket.CONNECTING)
    ) {
      return;
    }
    setConnStatus('connecting');
    const ws = new WebSocket(getWebSocketURL());
    state.ws = ws;

    ws.addEventListener('open', () => {
      state.wsConnected = true;
      state.reconnectAttempt = 0;
      setConnStatus(state.acpConnected ? 'online' : 'connecting');
      if (state.settings.page) sendWS({ type: 'settings_get' });
    });

    ws.addEventListener('message', (ev) => {
      try {
        const msg = JSON.parse(ev.data);
        handleServerEvent(msg);
      } catch (err) {
        console.error('Bad WS message', err);
      }
    });

    ws.addEventListener('close', () => {
      state.wsConnected = false;
      setConnStatus('offline');
      scheduleReconnect();
    });

    ws.addEventListener('error', () => {
      ws.close();
    });
  }

  function scheduleReconnect() {
    clearTimeout(state.reconnectTimer);
    const delay = Math.min(1000 * Math.pow(1.6, state.reconnectAttempt), 10000);
    state.reconnectAttempt += 1;
    state.reconnectTimer = setTimeout(connectWS, delay);
  }

  function sendWS(payload) {
    if (!state.ws || state.ws.readyState !== WebSocket.OPEN) {
      showToast('Reconnecting…');
      connectWS();
      return false;
    }
    state.ws.send(JSON.stringify(payload));
    return true;
  }

  function setConnStatus(mode) {
    els.connDot.className = 'conn-dot ' + mode;
    els.connDot.title =
      mode === 'online' ? 'Connected' : mode === 'connecting' ? 'Connecting…' : 'Disconnected';
  }

  // Re-sync cleanly when mobile app returns from background
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      if (!state.wsConnected) {
        connectWS();
      } else {
        sendWS({ type: 'sync' });
      }
    }
  });

  // ========================================================================
  // Server Event Handling
  // ========================================================================

  function handleServerEvent(msg) {
    switch (msg.type) {
      case 'state_sync':
        applyStateSync(msg.state || {});
        break;
      case 'status':
        state.acpConnected = Boolean(msg.connected);
        setConnStatus(state.acpConnected ? 'online' : 'offline');
        if (msg.agentInfo && msg.agentInfo.version) {
          setAgentVersion(msg.agentInfo.version);
        }
        if (state.settings.page) renderSettings();
        if (msg.error && !state.authRequired) {
          showBanner(msg.error, {
            isError: true,
            actions: [
              { label: 'Reconnect', onClick: () => sendWS({ type: 'restart_acp' }) },
              { label: 'Terminal', onClick: openTerminalView },
            ],
          });
        } else if (state.acpConnected) {
          hideBanner();
        }
        break;
      case 'auth_required':
        state.authRequired = true;
        if (state.settings.page) renderSettings();
        showBanner('Sign in with Google to start chatting.', {
          isError: false,
          actions: [
            { label: 'Sign in with Google', onClick: startGoogleLogin },
            { label: 'Terminal', onClick: openTerminalView },
          ],
        });
        break;
      case 'login_update':
        applyLoginState(msg.login);
        break;
      case 'sessions_list':
        state.sessions = msg.sessions || [];
        if (
          state.deletingSessionId &&
          !state.sessions.some((s) => s.sessionId === state.deletingSessionId)
        ) {
          state.deletingSessionId = null;
        }
        renderSessions();
        break;
      case 'session_deleted':
        state.deletingSessionId = null;
        clearSessionRowStates();
        if (Array.isArray(msg.sessions)) {
          state.sessions = msg.sessions;
        } else if (msg.sessionId) {
          state.sessions = state.sessions.filter((s) => s.sessionId !== msg.sessionId);
        }
        renderSessions();
        showToast('Conversation deleted');
        break;
      case 'session_pinned':
        if (Array.isArray(msg.sessions)) {
          state.sessions = msg.sessions;
        }
        clearSessionRowStates();
        renderSessions();
        showToast(msg.pinned ? 'Conversation pinned' : 'Conversation unpinned');
        break;
      case 'session_renamed':
        if (Array.isArray(msg.sessions)) {
          state.sessions = msg.sessions;
        }
        clearSessionRowStates();
        renderSessions();
        showToast(msg.title ? 'Conversation renamed' : 'Title reset');
        break;
      case 'session_info':
        if (msg.title) {
          state.title = msg.title;
          els.chatTitle.textContent = msg.title;
        }
        break;
      case 'mode_update':
        if (msg.modes) state.modes = msg.modes;
        if (msg.currentModeId) {
          state.modes.currentModeId = msg.currentModeId;
          const modeOpt = state.configOptions.find((c) => c.id === 'mode');
          if (modeOpt) modeOpt.currentValue = msg.currentModeId;
        }
        if (typeof msg.turboMode === 'boolean') state.turboMode = msg.turboMode;
        renderControls();
        break;
      case 'config_update':
        state.configOptions = msg.configOptions || [];
        renderControls();
        break;
      case 'commands_update':
        state.availableCommands = msg.commands || [];
        break;
      case 'usage_update':
        state.usage = msg.usage || {};
        renderUsage();
        break;
      case 'turn_start':
        state.isRunning = true;
        if (msg.userItem) {
          state.timeline.push(msg.userItem);
        }
        renderTimeline();
        updateRunningUI();
        scrollToBottom(true);
        break;
      case 'thought_chunk':
        appendTimelineText('thought', msg.text || '');
        renderTimeline();
        scrollToBottom();
        break;
      case 'assistant_chunk':
        appendTimelineText('assistant', msg.text || '');
        renderTimeline();
        scrollToBottom();
        break;
      case 'user_chunk':
        appendTimelineText('user', msg.text || '');
        renderTimeline();
        break;
      case 'tool_call':
        upsertToolCall(msg.toolCall);
        renderTimeline();
        scrollToBottom();
        break;
      case 'plan_update':
        upsertPlan(msg.entries || []);
        renderTimeline();
        scrollToBottom();
        break;
      case 'permission_request':
        if (msg.permission) {
          state.pendingPermissions = state.pendingPermissions.filter(
            (p) => p.requestId !== msg.permission.requestId
          );
          state.pendingPermissions.push(msg.permission);
          renderPermissions();
          scrollToBottom(true);
        }
        break;
      case 'permission_resolved':
        state.pendingPermissions = state.pendingPermissions.filter(
          (p) => p.requestId !== msg.requestId
        );
        renderPermissions();
        break;
      case 'turn_end':
        state.isRunning = false;
        updateRunningUI();
        renderTimeline();
        sendWS({ type: 'list_sessions' });
        if (window.AgyAccounts) window.AgyAccounts.refresh(false);
        break;
      case 'turn_error':
        state.isRunning = false;
        updateRunningUI();
        showBanner(msg.error || 'Agent turn failed', { isError: true });
        break;
      case 'error':
        if (state.deletingSessionId) {
          state.deletingSessionId = null;
          clearDeleteConfirm();
          renderSessions();
        }
        if (state.loadingOlderHistory) {
          state.loadingOlderHistory = false;
          renderTimeline();
        }
        showToast(msg.error || 'Error');
        break;
      case 'older_history': {
        const items = Array.isArray(msg.items) ? msg.items : [];
        const prevHeight = els.messagesScroll.scrollHeight;
        const prevTop = els.messagesScroll.scrollTop;
        state.loadingOlderHistory = false;
        state.timelineOffset = Number(msg.timelineOffset || 0);
        if (msg.timelineTotal !== undefined) {
          state.timelineTotal = Number(msg.timelineTotal || 0);
        }
        if (items.length) {
          state.timeline = items.concat(state.timeline);
        }
        renderTimeline();
        requestAnimationFrame(() => {
          const addedHeight = els.messagesScroll.scrollHeight - prevHeight;
          els.messagesScroll.scrollTop = prevTop + Math.max(0, addedHeight);
        });
        break;
      }
      case 'accounts_quota':
        if (window.AgyAccounts) window.AgyAccounts.handleWsMessage(msg);
        break;
      case 'scrum_update':
        if (window.ScrumUI) window.ScrumUI.handleWsMessage(msg);
        break;
      case 'local_command_result':
        if (msg.command === 'usage' && state.settings.usageLoading) {
          state.settings.usageLoading = false;
          state.settings.usage = msg.data || { text: msg.text || '' };
          if (state.settings.page) renderSettings();
          break;
        }
        renderLocalCommandResult(msg);
        break;
      case 'artifacts_list':
        renderArtifactsList(msg);
        break;
      case 'artifact_content':
        if (msg.artifact) renderArtifactContent(msg.artifact);
        break;
      case 'settings_state':
        state.settings.data = msg.settings || null;
        state.settings.busy = {};
        if (state.settings.page) renderSettings();
        break;
      case 'settings_result':
        if (msg.ok && msg.action === 'addon') state.settings.addonChanged = true;
        if (!msg.ok && msg.action === 'agy') state.settings.agyChanged = false;
        state.settings.notice = {
          ok: Boolean(msg.ok),
          text: msg.message || (msg.ok ? 'Saved' : 'Something went wrong'),
        };
        if (msg.ok && msg.action === 'logout') {
          state.authRequired = true;
          sendWS({ type: 'restart_acp' });
        }
        if (msg.ok) showToast(msg.message || 'Saved');
        if (state.settings.page) renderSettings();
        break;
      case 'queue_update':
        if (!msg.sessionId || msg.sessionId === state.sessionId) {
          state.queuedPrompts = Array.isArray(msg.queuedPrompts) ? msg.queuedPrompts : [];
          renderQueue();
        }
        break;
      case 'prompt_queued':
        showToast('Follow-up queued');
        break;
      case 'background_update':
        if (!msg.sessionId || msg.sessionId === state.sessionId) {
          state.backgroundActivities = Array.isArray(msg.backgroundActivities)
            ? msg.backgroundActivities
            : [];
          renderBackgroundActivities();
          updateRunningUI();
        }
        break;
      case 'running_sessions': {
        const prevWaitingActive = state.waitingSessionIds.includes(state.sessionId);
        state.runningSessionIds = Array.isArray(msg.runningSessionIds) ? msg.runningSessionIds : [];
        if (Array.isArray(msg.waitingSessionIds)) {
          state.waitingSessionIds = msg.waitingSessionIds;
        }
        if (Array.isArray(msg.unreadSessionIds)) {
          state.unreadSessionIds = msg.unreadSessionIds;
        }
        updateBackgroundRunningBadge();
        renderSessions();
        if (prevWaitingActive !== state.waitingSessionIds.includes(state.sessionId)) {
          renderTimeline();
        }
        break;
      }
    }
  }

  function applyStateSync(s) {
    state.acpConnected = Boolean(s.connected);
    setConnStatus(state.wsConnected ? (state.acpConnected ? 'online' : 'connecting') : 'offline');
    if (s.agentInfo && s.agentInfo.version) {
      setAgentVersion(s.agentInfo.version);
    }
    state.authRequired = Boolean(s.authRequired);
    state.workingDir = s.workingDir || '';
    state.sessionId = s.sessionId || null;
    state.title = s.title || 'New Chat';
    state.isRunning = Boolean(s.isRunning);
    state.runningSessionIds = Array.isArray(s.runningSessionIds) ? s.runningSessionIds : [];
    state.waitingSessionIds = Array.isArray(s.waitingSessionIds) ? s.waitingSessionIds : [];
    state.unreadSessionIds = Array.isArray(s.unreadSessionIds) ? s.unreadSessionIds : [];
    state.modes = s.modes || {};
    state.allowTurbo = Boolean(s.allowTurbo);
    state.turboMode = Boolean(s.turboMode);
    state.configOptions = s.configOptions || [];
    state.availableCommands = s.availableCommands || [];
    state.usage = s.usage || {};
    state.timeline = Array.isArray(s.timeline) ? s.timeline : [];
    state.timelineOffset = Number(s.timelineOffset || 0);
    state.timelineTotal = Number(s.timelineTotal || state.timeline.length);
    state.loadingOlderHistory = false;
    state.queuedPrompts = Array.isArray(s.queuedPrompts) ? s.queuedPrompts : [];
    state.backgroundActivities = Array.isArray(s.backgroundActivities)
      ? s.backgroundActivities
      : [];
    state.pendingPermissions = Array.isArray(s.pendingPermissions) ? s.pendingPermissions : [];

    els.chatTitle.textContent = state.title;
    renderControls();
    renderUsage();
    renderTimeline();
    renderPermissions();
    renderBackgroundActivities();
    renderQueue();
    renderSessions();
    updateRunningUI();
    updateBackgroundRunningBadge();

    if (s.login && (s.login.active || s.login.status === 'error')) {
      applyLoginState(s.login);
    }

    if (s.authRequired) {
      showBanner('Sign in with Google to start chatting.', {
        actions: [
          { label: 'Sign in with Google', onClick: startGoogleLogin },
          { label: 'Terminal', onClick: openTerminalView },
        ],
      });
    } else if (s.lastError && !s.connected) {
      showBanner(s.lastError, {
        isError: true,
        actions: [
          { label: 'Reconnect', onClick: () => sendWS({ type: 'restart_acp' }) },
          { label: 'Terminal', onClick: openTerminalView },
        ],
      });
    } else {
      hideBanner();
    }

    if (state.settings.page) renderSettings();
    if (s.connected && !s.authRequired) {
      sendWS({ type: 'list_sessions' });
    }
    scrollToBottom(true);
  }

  function setAgentVersion(version) {
    state.agentVersion = String(version || '');
    els.agentVersion.textContent = state.agentVersion ? `agy ${state.agentVersion}` : 'Changelog';
  }

  function appendTimelineText(role, text) {
    if (!text) return;
    const last = state.timeline[state.timeline.length - 1];
    if (last && last.type === role) {
      last.text += text;
    } else {
      state.timeline.push({ type: role, text });
    }
  }

  function upsertToolCall(tc) {
    if (!tc) return;
    for (let i = state.timeline.length - 1; i >= 0; i--) {
      if (
        state.timeline[i].type === 'tool_call' &&
        state.timeline[i].toolCallId === tc.toolCallId
      ) {
        state.timeline[i] = tc;
        return;
      }
    }
    state.timeline.push(tc);
  }

  function upsertPlan(entries) {
    for (let i = state.timeline.length - 1; i >= 0; i--) {
      if (state.timeline[i].type === 'user') {
        break;
      }
      if (state.timeline[i].type === 'plan') {
        state.timeline[i].entries = entries;
        return;
      }
    }
    state.timeline.push({ type: 'plan', entries });
  }

  // ========================================================================
  // Controls, Usage & Sessions Rendering
  // ========================================================================

  function getSessionControls() {
    const modelOpt = state.configOptions.find((c) => c.id === 'model');
    const thinkOpt = state.configOptions.find((c) =>
      ['thought_level', 'thinking_level', 'thinkingLevel', 'reasoning_effort'].includes(c.id)
    );
    const modeOpt = state.configOptions.find((c) => c.id === 'mode');
    const rawModeOptions =
      modeOpt && modeOpt.options
        ? modeOpt.options
        : (state.modes.availableModes || []).map((m) => ({
            value: m.id,
            name: m.name,
            description: m.description,
          }));
    const modeOptions = rawModeOptions.map((m) => ({ ...m }));
    if (state.allowTurbo && !modeOptions.some((m) => m.value === 'turbo')) {
      modeOptions.push({ value: 'turbo', name: uiLabel('⚡', 'Turbo') });
    }
    const rawCurrentMode = state.modes.currentModeId || (modeOpt && modeOpt.currentValue) || 'auto';
    const isTurboActive = state.turboMode && rawCurrentMode !== 'plan';
    const effectiveMode = isTurboActive ? 'turbo' : rawCurrentMode;
    const activeModel =
      (modelOpt?.options || []).find((o) => o.value === modelOpt?.currentValue) || null;
    const activeThink =
      (thinkOpt?.options || []).find((o) => o.value === thinkOpt?.currentValue) || null;
    const activeMode = modeOptions.find((o) => o.value === effectiveMode) || null;
    return {
      modelOpt,
      thinkOpt,
      modeOptions,
      effectiveMode,
      isTurboActive,
      activeModel,
      activeThink,
      activeMode,
    };
  }

  function contextPercent() {
    const used = Number(state.usage.used || 0);
    const size = Number(state.usage.size || 0);
    return size > 0 ? Math.min(100, Math.round((used / size) * 100)) : null;
  }

  function renderControls() {
    const c = getSessionControls();
    const modelText = c.activeModel ? c.activeModel.name : 'Model';
    els.pillModel.textContent = modelText + (c.activeThink ? ` · ${c.activeThink.name}` : '');
    els.pillMode.textContent = c.isTurboActive
      ? uiLabel('⚡', 'Turbo')
      : c.activeMode
        ? c.activeMode.name
        : c.effectiveMode;
    els.pillMode.classList.toggle('turbo', c.isTurboActive);
    updateSettingsRowMeta();
    if (state.settings.page === 'session' || state.settings.page === 'index') renderSettings();
  }

  function updateSettingsRowMeta() {
    if (!els.settingsRowMeta) return;
    const c = getSessionControls();
    const model = c.activeModel ? c.activeModel.name.replace(/\s*\(.*\)$/, '') : '';
    const mode = c.isTurboActive ? 'Turbo' : c.activeMode ? c.activeMode.name : '';
    els.settingsRowMeta.textContent = [model, mode].filter(Boolean).join(' · ');
  }

  function setSessionModel(value) {
    sendWS({ type: 'set_config', configId: 'model', value });
  }

  function setSessionEffort(value) {
    const thinkOpt = getSessionControls().thinkOpt;
    sendWS({ type: 'set_config', configId: (thinkOpt && thinkOpt.id) || 'thought_level', value });
  }

  function setSessionMode(chosen) {
    if (chosen === 'turbo' && !state.turboMode) {
      showToast('Switching to Turbo…');
    } else if (state.turboMode && chosen !== 'plan' && chosen !== 'turbo') {
      showToast('Switching out of Turbo…');
    }
    sendWS({ type: 'set_mode', modeId: chosen });
  }

  function renderUsage() {
    updateSettingsRowMeta();
    if (state.settings.page === 'session' || state.settings.page === 'index') renderSettings();
  }

  function formatCompactNum(n) {
    if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M';
    if (n >= 1000) return Math.round(n / 1000) + 'k';
    return String(n);
  }

  function updateBackgroundRunningBadge() {
    const bgWaiting = state.waitingSessionIds.filter((id) => id && id !== state.sessionId).length;
    const bgRunning = state.runningSessionIds.filter((id) => id && id !== state.sessionId).length;
    const bgUnread = state.unreadSessionIds.filter((id) => id && id !== state.sessionId).length;
    els.btnOpenDrawer.classList.toggle('has-bg-waiting', bgWaiting > 0);
    els.btnOpenDrawer.classList.toggle('has-bg-running', bgWaiting === 0 && bgRunning > 0);
    els.btnOpenDrawer.classList.toggle(
      'has-bg-ready',
      bgWaiting === 0 && bgRunning === 0 && bgUnread > 0
    );
    if (bgWaiting > 0) {
      els.btnOpenDrawer.title = `${bgWaiting} conversation(s) waiting for input`;
    } else if (bgRunning > 0) {
      els.btnOpenDrawer.title = `${bgRunning} conversation(s) working in background`;
    } else if (bgUnread > 0) {
      els.btnOpenDrawer.title = `${bgUnread} conversation(s) have a reply ready`;
    } else {
      els.btnOpenDrawer.title = 'Open menu';
    }
  }

  function renderSessions() {
    const q = (els.sessionSearch.value || '').trim().toLowerCase();
    const filtered = state.sessions.filter((s) => {
      if (!q) return true;
      return (
        (s.title || '').toLowerCase().includes(q) || (s.sessionId || '').toLowerCase().includes(q)
      );
    });

    els.sessionsList.innerHTML = '';
    if (!filtered.length) {
      const empty = document.createElement('div');
      empty.className = 'sessions-empty';
      empty.textContent = q ? 'No matching threads' : 'No saved conversations yet';
      els.sessionsList.appendChild(empty);
      return;
    }

    filtered.forEach((s) => {
      const isActive = s.sessionId === state.sessionId;
      const isPinned = Boolean(s.pinned);
      const isWaiting = state.waitingSessionIds.includes(s.sessionId);
      const isRunningBg = state.runningSessionIds.includes(s.sessionId);
      const isUnread = state.unreadSessionIds.includes(s.sessionId);
      const isMenuOpen = state.openSessionMenuId === s.sessionId;
      const isRenaming = state.renamingSessionId === s.sessionId;
      const isConfirming = state.confirmDeleteSessionId === s.sessionId;
      const isDeleting = state.deletingSessionId === s.sessionId;

      const row = document.createElement('div');
      row.className =
        'session-item' +
        (isActive ? ' active' : '') +
        (isPinned ? ' pinned' : '') +
        (isWaiting ? ' waiting' : isRunningBg ? ' running' : isUnread ? ' ready' : '') +
        (isConfirming ? ' confirming' : '') +
        (isDeleting ? ' deleting' : '');

      const topRow = document.createElement('div');
      topRow.className = 'session-item-top';

      const mainBtn = document.createElement('button');
      mainBtn.type = 'button';
      mainBtn.className = 'session-item-main';
      mainBtn.disabled = isDeleting;
      const title = document.createElement('div');
      title.className = 'session-item-title';
      if (isPinned) {
        const pinIcon = document.createElement('span');
        pinIcon.className = 'session-pin-icon';
        if (activeUiTheme().emoji) {
          pinIcon.textContent = '📌';
        } else {
          pinIcon.innerHTML =
            '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 17v5M9 3h6l-1 6 3 3H7l3-3-1-6Z"/></svg>';
          pinIcon.setAttribute('aria-label', 'Pinned');
        }
        pinIcon.title = 'Pinned';
        title.appendChild(pinIcon);
      }
      const titleText = document.createElement('span');
      titleText.className = 'session-item-title-text';
      titleText.textContent = s.title || 'Untitled conversation';
      title.appendChild(titleText);

      const meta = document.createElement('div');
      meta.className = 'session-item-meta';
      if (isWaiting) {
        const pill = document.createElement('span');
        pill.className = 'session-status-pill waiting';
        const dot = document.createElement('span');
        dot.className = 'session-status-dot waiting';
        pill.append(dot, document.createTextNode('Needs input'));
        meta.appendChild(pill);
      } else if (isRunningBg) {
        const pill = document.createElement('span');
        pill.className = 'session-status-pill working';
        const dot = document.createElement('span');
        dot.className = 'session-status-dot working';
        pill.append(dot, document.createTextNode('Working'));
        meta.appendChild(pill);
      } else if (isUnread) {
        const pill = document.createElement('span');
        pill.className = 'session-status-pill ready';
        const dot = document.createElement('span');
        dot.className = 'session-status-dot ready';
        pill.append(dot, document.createTextNode('Ready'));
        meta.appendChild(pill);
      }
      const timeSpan = document.createElement('span');
      timeSpan.textContent = formatRelativeTime(s.updatedAt);
      meta.appendChild(timeSpan);
      mainBtn.appendChild(title);
      mainBtn.appendChild(meta);
      mainBtn.addEventListener('click', () => {
        if (isDeleting || isRenaming) return;
        closeDrawer();
        sendWS({ type: 'load_session', sessionId: s.sessionId, title: s.title });
      });

      const actions = document.createElement('div');
      actions.className = 'session-item-actions';

      if (isDeleting) {
        const lbl = document.createElement('span');
        lbl.className = 'session-deleting-label';
        lbl.textContent = 'Deleting…';
        actions.appendChild(lbl);
      } else {
        const moreBtn = document.createElement('button');
        moreBtn.type = 'button';
        moreBtn.className =
          'session-more-btn' + (isMenuOpen || isRenaming || isConfirming ? ' open' : '');
        moreBtn.title = 'Conversation options';
        moreBtn.setAttribute('aria-label', `Options for ${s.title || 'conversation'}`);
        moreBtn.innerHTML =
          '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg>';
        moreBtn.addEventListener('click', (ev) => {
          ev.stopPropagation();
          const wasOpen = isMenuOpen || isRenaming || isConfirming;
          clearSessionRowStates();
          if (!wasOpen) {
            state.openSessionMenuId = s.sessionId;
          }
          renderSessions();
        });
        actions.appendChild(moreBtn);
      }

      topRow.append(mainBtn, actions);
      row.appendChild(topRow);

      if (isRenaming) {
        const renameRow = document.createElement('div');
        renameRow.className = 'session-rename-row';

        const input = document.createElement('input');
        input.type = 'text';
        input.className = 'session-rename-input';
        input.value = s.title || '';
        input.placeholder = 'Conversation title (blank = reset)';
        input.maxLength = 120;

        const saveRename = () => {
          const val = input.value.trim();
          clearSessionRowStates();
          renderSessions();
          sendWS({ type: 'rename_session', sessionId: s.sessionId, title: val });
        };

        input.addEventListener('keydown', (ev) => {
          if (ev.key === 'Enter') {
            ev.preventDefault();
            ev.stopPropagation();
            saveRename();
          } else if (ev.key === 'Escape') {
            ev.preventDefault();
            ev.stopPropagation();
            clearSessionRowStates();
            renderSessions();
          }
        });

        const saveBtn = document.createElement('button');
        saveBtn.type = 'button';
        saveBtn.className = 'session-save-btn';
        saveBtn.textContent = 'Save';
        saveBtn.addEventListener('click', (ev) => {
          ev.stopPropagation();
          saveRename();
        });

        const cancelBtn = document.createElement('button');
        cancelBtn.type = 'button';
        cancelBtn.className = 'session-cancel-btn';
        cancelBtn.textContent = 'Cancel';
        cancelBtn.addEventListener('click', (ev) => {
          ev.stopPropagation();
          clearSessionRowStates();
          renderSessions();
        });

        renameRow.append(input, saveBtn, cancelBtn);
        row.appendChild(renameRow);
        setTimeout(() => {
          input.focus();
          input.select();
        }, 0);
      } else if (isConfirming) {
        const confirmBar = document.createElement('div');
        confirmBar.className = 'session-menu-bar';

        const confirmBtn = document.createElement('button');
        confirmBtn.type = 'button';
        confirmBtn.className = 'session-confirm-btn';
        confirmBtn.textContent = 'Confirm Delete';
        confirmBtn.addEventListener('click', (ev) => {
          ev.stopPropagation();
          clearSessionRowStates();
          state.deletingSessionId = s.sessionId;
          renderSessions();
          sendWS({ type: 'delete_session', sessionId: s.sessionId });
        });

        const cancelBtn = document.createElement('button');
        cancelBtn.type = 'button';
        cancelBtn.className = 'session-cancel-btn';
        cancelBtn.textContent = 'Cancel';
        cancelBtn.addEventListener('click', (ev) => {
          ev.stopPropagation();
          clearSessionRowStates();
          renderSessions();
        });

        confirmBar.append(confirmBtn, cancelBtn);
        row.appendChild(confirmBar);
      } else if (isMenuOpen) {
        const menuBar = document.createElement('div');
        menuBar.className = 'session-menu-bar';

        const pinBtn = document.createElement('button');
        pinBtn.type = 'button';
        pinBtn.className = 'session-menu-btn';
        pinBtn.textContent = isPinned ? 'Unpin' : uiLabel('📌', 'Pin');
        pinBtn.addEventListener('click', (ev) => {
          ev.stopPropagation();
          clearSessionRowStates();
          renderSessions();
          sendWS({ type: 'pin_session', sessionId: s.sessionId, pinned: !isPinned });
        });

        const renameBtn = document.createElement('button');
        renameBtn.type = 'button';
        renameBtn.className = 'session-menu-btn';
        renameBtn.textContent = uiLabel('✏️', 'Rename');
        renameBtn.addEventListener('click', (ev) => {
          ev.stopPropagation();
          clearSessionRowStates();
          state.renamingSessionId = s.sessionId;
          renderSessions();
        });

        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'session-menu-btn danger';
        delBtn.textContent = 'Delete';
        delBtn.addEventListener('click', (ev) => {
          ev.stopPropagation();
          clearSessionRowStates();
          state.confirmDeleteSessionId = s.sessionId;
          state.confirmDeleteTimer = setTimeout(() => {
            if (state.confirmDeleteSessionId === s.sessionId) {
              clearDeleteConfirm();
              renderSessions();
            }
          }, 6000);
          renderSessions();
        });

        menuBar.append(pinBtn, renameBtn, delBtn);
        row.appendChild(menuBar);
      }

      els.sessionsList.appendChild(row);
    });
  }

  els.sessionSearch.addEventListener('input', renderSessions);
  els.btnRefreshSessions.addEventListener('click', () => sendWS({ type: 'list_sessions' }));

  function startNewChat() {
    closeDrawer();
    sendWS({ type: 'new_session' });
  }
  els.btnNewChat.addEventListener('click', startNewChat);
  els.btnTopNew.addEventListener('click', startNewChat);

  function formatRelativeTime(iso) {
    if (!iso) return '';
    const diff = Math.max(0, Date.now() - new Date(iso).getTime());
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    return `${days}d ago`;
  }

  // ========================================================================
  // Timeline & Markdown Rendering
  // ========================================================================

  function renderTimeline() {
    const hasItems = state.timeline.length > 0;
    els.emptyState.classList.toggle('hidden', hasItems);

    // Track which <details> elements were manually opened by the user
    const openKeys = new Set();
    els.timeline.querySelectorAll('details[data-key][open]').forEach((el) => {
      openKeys.add(el.getAttribute('data-key'));
    });

    const frag = document.createDocumentFragment();
    if (state.timelineOffset > 0) {
      const wrap = document.createElement('div');
      wrap.className = 'older-history-bar';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'older-history-btn';
      btn.disabled = state.loadingOlderHistory;
      btn.textContent = state.loadingOlderHistory
        ? 'Loading earlier messages…'
        : `Load earlier messages (${state.timelineOffset} more)`;
      btn.addEventListener('click', () => {
        if (state.loadingOlderHistory || state.timelineOffset <= 0) return;
        state.loadingOlderHistory = true;
        renderTimeline();
        sendWS({ type: 'load_older_history', beforeOffset: state.timelineOffset });
      });
      wrap.appendChild(btn);
      frag.appendChild(wrap);
    }
    for (let idx = 0; idx < state.timeline.length; idx++) {
      const item = state.timeline[idx];

      // Group multi-step operation sequences (including interspersed reasoning thoughts)
      // whenever a contiguous run of thought/tool_call items contains 2+ tool calls.
      if (item.type === 'tool_call' || item.type === 'thought') {
        let end = idx;
        let toolCount = item.type === 'tool_call' ? 1 : 0;
        while (
          end + 1 < state.timeline.length &&
          (state.timeline[end + 1].type === 'tool_call' ||
            state.timeline[end + 1].type === 'thought')
        ) {
          end += 1;
          if (state.timeline[end].type === 'tool_call') toolCount += 1;
        }
        if (toolCount >= 2) {
          const run = state.timeline.slice(idx, end + 1);
          frag.appendChild(renderToolGroup(run, idx, openKeys));
          idx = end;
          continue;
        }
      }

      if (item.type === 'tool_call') {
        frag.appendChild(renderToolCard(item, openKeys));
        continue;
      }

      if (item.type === 'user') {
        const div = document.createElement('div');
        div.className = 'msg-user';
        div.textContent = item.text || '';
        if (item.images && item.images.length) {
          const badges = document.createElement('div');
          badges.className = 'msg-user-images';
          item.images.forEach((im) => {
            const b = document.createElement('span');
            b.className = 'msg-user-img-badge';
            b.textContent = uiLabel('📎', im.name || 'image');
            badges.appendChild(b);
          });
          div.appendChild(badges);
        }
        frag.appendChild(div);
      } else if (item.type === 'thought') {
        const key = 'thought-' + idx;
        const details = document.createElement('details');
        details.className = 'thought-card';
        details.setAttribute('data-key', key);
        if (openKeys.has(key)) details.open = true;

        const sum = document.createElement('summary');
        sum.textContent = uiLabel('💭', 'Reasoning');
        const body = document.createElement('div');
        body.className = 'thought-body';
        body.textContent = item.text || '';
        details.appendChild(sum);
        details.appendChild(body);
        frag.appendChild(details);
      } else if (item.type === 'assistant') {
        const div = document.createElement('div');
        div.className = 'msg-assistant';
        div.innerHTML = renderMarkdown(item.text || '');
        wireCopyButtons(div);
        frag.appendChild(div);
      } else if (item.type === 'plan') {
        frag.appendChild(renderPlanCard(item));
      }
    }

    const activeAsk = findActiveAskQuestion();
    if (activeAsk) {
      frag.appendChild(renderAskQuestionCard(activeAsk));
    }

    els.timeline.innerHTML = '';
    els.timeline.appendChild(frag);
  }

  function findActiveAskQuestion() {
    if (state.isRunning || !state.sessionId || !state.waitingSessionIds.includes(state.sessionId)) {
      return null;
    }
    for (let i = state.timeline.length - 1; i >= 0; i--) {
      const it = state.timeline[i];
      if (it.type === 'user') break;
      if (
        it.type === 'tool_call' &&
        String(it.name || '')
          .toLowerCase()
          .includes('ask_question') &&
        it.args &&
        Array.isArray(it.args.questions) &&
        it.args.questions.length
      ) {
        return it.args.questions;
      }
    }
    return null;
  }

  function renderAskQuestionCard(questions) {
    const card = document.createElement('div');
    card.className = 'ask-options-card';
    const singleQuestion = questions.length === 1;

    questions.forEach((q, qIdx) => {
      const opts = Array.isArray(q.options) ? q.options : [];
      if (!opts.length) return;
      const isMulti = Boolean(q.is_multi_select);

      const block = document.createElement('div');
      block.className = 'ask-question-block';

      const hdr = document.createElement('div');
      hdr.className = 'ask-question-label';
      hdr.textContent = singleQuestion
        ? 'Choose an option:'
        : `Q${qIdx + 1}: ${q.question || 'Choose an option'}`;
      block.appendChild(hdr);

      const btnWrap = document.createElement('div');
      btnWrap.className = 'ask-options-list';
      opts.forEach((optText) => {
        const label = String(optText || '');
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className =
          'ask-option-btn' +
          (label.toLowerCase().startsWith('(recommended)') ? ' recommended' : '');
        btn.textContent = label;
        btn.addEventListener('click', () => {
          if (singleQuestion && !isMulti) {
            els.promptInput.value = label;
            submitPrompt();
          } else {
            const cur = els.promptInput.value.trim();
            els.promptInput.value = cur ? `${cur}\n${label}` : label;
            els.promptInput.focus();
            autoResizeInput();
            updateSendEnabled();
          }
        });
        btnWrap.appendChild(btn);
      });
      block.appendChild(btnWrap);
      card.appendChild(block);
    });
    return card;
  }

  function renderToolGroup(items, baseIdx, openKeys) {
    const toolItems = items.filter((it) => it.type === 'tool_call');
    const firstTool = toolItems[0] || items[0];
    const key = 'tool-group-' + (firstTool.toolCallId || firstTool.title || baseIdx);
    const details = document.createElement('details');
    details.className = 'tool-group';
    details.setAttribute('data-key', key);
    if (openKeys.has(key)) details.open = true;

    const hasFailed = toolItems.some((tc) => tc.status === 'failed');
    const activeItem = [...toolItems]
      .reverse()
      .find((tc) => tc.status === 'in_progress' || tc.status === 'pending');
    const completedCount = toolItems.filter((tc) => tc.status === 'completed').length;
    const aggStatus = activeItem ? 'in_progress' : hasFailed ? 'failed' : 'completed';

    const sum = document.createElement('summary');
    const dot = document.createElement('span');
    dot.className = 'tool-status-dot ' + aggStatus;

    const title = document.createElement('span');
    title.className = 'tool-title';
    if (activeItem) {
      title.textContent = summarizeToolTitle(activeItem);
    } else {
      const names = [];
      toolItems.forEach((tc) => {
        const label = tc.name || tc.kind || 'tool';
        if (!names.includes(label)) names.push(label);
      });
      const preview = names.slice(0, 3).join(', ') + (names.length > 3 ? '…' : '');
      title.textContent = preview
        ? `${toolItems.length} operations · ${preview}`
        : `${toolItems.length} operations`;
    }

    const badge = document.createElement('span');
    badge.className = 'tool-badge';
    badge.textContent = activeItem
      ? `${completedCount}/${toolItems.length} ops`
      : `${toolItems.length} ops`;

    const chev = document.createElement('span');
    chev.className = 'tool-group-chevron';
    chev.textContent = '▸';

    sum.append(dot, title, badge, chev);
    details.appendChild(sum);

    const list = document.createElement('div');
    list.className = 'tool-group-list';
    items.forEach((entry, offset) => {
      if (entry.type === 'tool_call') {
        list.appendChild(renderToolCard(entry, openKeys));
      } else if (entry.type === 'thought') {
        const tKey = 'thought-' + (baseIdx + offset);
        const tDetails = document.createElement('details');
        tDetails.className = 'thought-card';
        tDetails.setAttribute('data-key', tKey);
        if (openKeys.has(tKey)) tDetails.open = true;
        const tSum = document.createElement('summary');
        tSum.textContent = uiLabel('💭', 'Reasoning');
        const tBody = document.createElement('div');
        tBody.className = 'thought-body';
        tBody.textContent = entry.text || '';
        tDetails.append(tSum, tBody);
        list.appendChild(tDetails);
      }
    });
    details.appendChild(list);
    return details;
  }

  function renderToolCard(tc, openKeys) {
    const key = 'tool-' + (tc.toolCallId || tc.title);
    const details = document.createElement('details');
    details.className = 'tool-card';
    details.setAttribute('data-key', key);
    if (openKeys.has(key)) details.open = true;

    const sum = document.createElement('summary');
    const dot = document.createElement('span');
    dot.className = 'tool-status-dot ' + (tc.status || 'in_progress');
    const title = document.createElement('span');
    title.className = 'tool-title';
    title.textContent = summarizeToolTitle(tc);
    const badge = document.createElement('span');
    badge.className = 'tool-badge';
    badge.textContent = tc.name || tc.kind || 'tool';
    sum.append(dot, title, badge);
    details.appendChild(sum);

    const body = document.createElement('div');
    body.className = 'tool-body';

    if (tc.args && Object.keys(tc.args).length) {
      const pre = document.createElement('pre');
      pre.className = 'tool-pre';
      pre.textContent = typeof tc.args === 'string' ? tc.args : JSON.stringify(tc.args, null, 2);
      body.appendChild(pre);
    }

    // Render ACP content blocks (diffs or text)
    if (Array.isArray(tc.content)) {
      tc.content.forEach((c) => {
        if (c && c.type === 'diff') {
          body.appendChild(renderDiffBlock(c));
        } else if (c && c.type === 'content' && c.content && c.content.text) {
          const pre = document.createElement('pre');
          pre.className = 'tool-pre';
          pre.textContent = c.content.text;
          body.appendChild(pre);
        }
      });
    }

    if (tc.rawOutput !== undefined && tc.rawOutput !== null) {
      const pre = document.createElement('pre');
      pre.className = 'tool-pre';
      pre.textContent =
        typeof tc.rawOutput === 'string' ? tc.rawOutput : JSON.stringify(tc.rawOutput, null, 2);
      body.appendChild(pre);
    }

    details.appendChild(body);
    return details;
  }

  function summarizeToolTitle(tc) {
    if (tc.title && tc.title !== tc.name) return tc.title;
    const args = tc.args || {};
    if (args.CommandLine) return args.CommandLine;
    if (args.Path) return `${tc.name || 'file'}: ${args.Path}`;
    if (args.toolSummary) return args.toolSummary;
    return tc.title || tc.name || 'Running tool…';
  }

  function renderDiffBlock(diff) {
    const wrap = document.createElement('div');
    wrap.className = 'diff-view';
    const hdr = document.createElement('div');
    hdr.className = 'diff-file';
    hdr.textContent = diff.path || 'File diff';
    wrap.appendChild(hdr);

    const oldLines = (diff.oldText || '').split('\n');
    const newLines = (diff.newText || '').split('\n');
    if (diff.oldText) {
      oldLines.slice(0, 40).forEach((ln) => {
        const div = document.createElement('div');
        div.className = 'diff-line del';
        div.textContent = '- ' + ln;
        wrap.appendChild(div);
      });
    }
    if (diff.newText) {
      newLines.slice(0, 40).forEach((ln) => {
        const div = document.createElement('div');
        div.className = 'diff-line add';
        div.textContent = '+ ' + ln;
        wrap.appendChild(div);
      });
    }
    return wrap;
  }

  function renderPlanCard(plan) {
    const entries = Array.isArray(plan.entries) ? plan.entries : [];
    const total = entries.length;
    const doneCount = entries.filter(
      (e) => e.status === 'completed' || e.status === 'done' || e.status === 'skipped'
    ).length;
    const allDone = total > 0 && doneCount === total && !entries.some((e) => e.status === 'failed');

    const card = document.createElement('div');
    card.className = 'plan-card' + (allDone ? ' all-done' : '');

    const header = document.createElement('div');
    header.className = 'plan-card-header';
    const title = document.createElement('span');
    title.className = 'plan-card-title';
    title.textContent = 'Steps';
    const count = document.createElement('span');
    count.className = 'plan-card-count' + (allDone ? ' done' : '');
    count.textContent = allDone ? `${doneCount}/${total} ✓` : `${doneCount}/${total}`;
    header.append(title, count);
    card.appendChild(header);

    if (total > 0) {
      const bar = document.createElement('div');
      bar.className = 'plan-progress-bar';
      const fill = document.createElement('div');
      fill.className = 'plan-progress-fill' + (allDone ? ' done' : '');
      fill.style.width = `${Math.round((doneCount / total) * 100)}%`;
      bar.appendChild(fill);
      card.appendChild(bar);
    }

    const list = document.createElement('div');
    list.className = 'plan-list';
    entries.forEach((e) => {
      const st = (e.status || 'pending').toLowerCase();
      const norm = st === 'done' ? 'completed' : st;
      const row = document.createElement('div');
      row.className = 'plan-item status-' + norm;

      const icon = document.createElement('span');
      icon.className = 'plan-item-icon';
      if (norm === 'completed') {
        icon.textContent = '✓';
      } else if (norm === 'in_progress') {
        icon.textContent = '●';
      } else if (norm === 'failed') {
        icon.textContent = '✕';
      } else if (norm === 'skipped') {
        icon.textContent = '—';
      } else {
        icon.textContent = '○';
      }

      const text = document.createElement('span');
      text.className = 'plan-item-text';
      text.textContent = e.content || e.title || '';

      row.append(icon, text);
      list.appendChild(row);
    });
    card.appendChild(list);
    return card;
  }

  function renderPermissions() {
    els.permissionsSlot.innerHTML = '';
    state.pendingPermissions.forEach((perm) => {
      const card = document.createElement('div');
      card.className = 'perm-card';

      const hdr = document.createElement('div');
      hdr.className = 'perm-header';
      hdr.textContent = uiLabel('⚠️', 'Approval Required');
      card.appendChild(hdr);

      const tc = perm.toolCall || {};
      const detail = document.createElement('div');
      detail.className = 'perm-detail';
      detail.textContent = summarizeToolTitle(tc);
      card.appendChild(detail);

      if (tc.rawInput || tc.args) {
        const pre = document.createElement('pre');
        pre.className = 'tool-pre';
        const raw = tc.rawInput || tc.args;
        pre.textContent = typeof raw === 'string' ? raw : JSON.stringify(raw, null, 2);
        card.appendChild(pre);
      }

      const actions = document.createElement('div');
      actions.className = 'perm-actions';

      const opts = perm.options || [];
      if (opts.length) {
        opts.forEach((opt) => {
          const btn = document.createElement('button');
          const kind = opt.kind || '';
          btn.className =
            'perm-btn ' +
            (kind.includes('reject')
              ? 'reject'
              : kind.includes('always')
                ? 'allow-always'
                : 'allow');
          btn.textContent = opt.name || opt.optionId;
          btn.addEventListener('click', () => {
            sendWS({
              type: 'permission_response',
              requestId: perm.requestId,
              optionId: opt.optionId,
            });
          });
          actions.appendChild(btn);
        });
      } else {
        const cancelBtn = document.createElement('button');
        cancelBtn.className = 'perm-btn reject';
        cancelBtn.textContent = 'Cancel';
        cancelBtn.addEventListener('click', () => {
          sendWS({
            type: 'permission_response',
            requestId: perm.requestId,
            cancelled: true,
          });
        });
        actions.appendChild(cancelBtn);
      }

      card.appendChild(actions);
      els.permissionsSlot.appendChild(card);
    });
  }

  function formatDurationSec(secs) {
    const s = Math.max(0, Math.round(secs));
    if (s < 60) return `${s}s`;
    const m = Math.floor(s / 60);
    const rem = s % 60;
    if (m < 60) return rem > 0 ? `${m}m ${rem}s` : `${m}m`;
    const h = Math.floor(m / 60);
    return `${h}h ${m % 60}m`;
  }

  function renderBackgroundActivities() {
    if (!els.bgActivitySlot) return;
    const items = state.isRunning ? state.backgroundActivities || [] : [];
    els.bgActivitySlot.innerHTML = '';
    els.bgActivitySlot.classList.toggle('hidden', items.length === 0);

    if (items.length === 0) {
      if (state.bgTickTimer) {
        clearInterval(state.bgTickTimer);
        state.bgTickTimer = null;
      }
      return;
    }

    const nowSec = Date.now() / 1000;
    items.forEach((act) => {
      const pill = document.createElement('div');
      pill.className = 'bg-activity-pill kind-' + (act.kind || 'task');

      const icon = document.createElement('span');
      icon.className = 'bg-activity-icon';
      const bgIcon = BG_ACTIVITY_ICONS[act.kind] || BG_ACTIVITY_ICONS.task;
      icon.textContent = activeUiTheme().emoji ? bgIcon.emoji : bgIcon.text;

      const lbl = document.createElement('span');
      lbl.className = 'bg-activity-label';
      lbl.textContent = act.label || 'Background task';

      const meta = document.createElement('span');
      meta.className = 'bg-activity-meta';
      if (act.fireAt) {
        const rem = act.fireAt - nowSec;
        meta.textContent = rem > 0.5 ? `${formatDurationSec(rem)} left` : 'waking…';
      } else if (act.startedAt) {
        meta.textContent = formatDurationSec(nowSec - act.startedAt);
      }

      pill.append(icon, lbl, meta);
      els.bgActivitySlot.appendChild(pill);
    });

    if (!state.bgTickTimer) {
      state.bgTickTimer = setInterval(() => {
        if (!state.isRunning || !(state.backgroundActivities || []).length) {
          clearInterval(state.bgTickTimer);
          state.bgTickTimer = null;
          return;
        }
        renderBackgroundActivities();
      }, 1000);
    }
  }

  function updateRunningUI() {
    els.typingIndicator.classList.toggle('hidden', !state.isRunning);
    els.btnStop.classList.toggle('hidden', !state.isRunning);
    els.btnSend.classList.toggle('queue-mode', state.isRunning);
    els.btnSend.title = state.isRunning ? 'Queue follow-up message' : 'Send message';
    els.promptInput.placeholder =
      voice && voice.isListening()
        ? `Listening (${voiceApi.getEffectiveVoiceLang()})…`
        : state.isRunning
          ? 'Queue follow-up…'
          : 'Message Antigravity…';
    if (els.typingLabel) {
      const bgs = state.backgroundActivities || [];
      if (state.isRunning && bgs.length > 0) {
        const kinds = new Set(bgs.map((b) => b.kind));
        if (kinds.has('timer') && kinds.size === 1) {
          els.typingLabel.textContent = 'Waiting on timer…';
        } else if (kinds.has('subagent') && kinds.size === 1) {
          els.typingLabel.textContent =
            bgs.length > 1 ? `Waiting on ${bgs.length} subagents…` : 'Waiting on subagent…';
        } else if (kinds.has('task') && kinds.size === 1) {
          els.typingLabel.textContent = 'Waiting on background task…';
        } else {
          els.typingLabel.textContent = `Waiting on ${bgs.length} background tasks…`;
        }
      } else {
        els.typingLabel.textContent = 'Thinking…';
      }
    }
    renderBackgroundActivities();
    updateSendEnabled();
  }

  function renderQueue() {
    if (!els.queuePreview) return;
    els.queuePreview.innerHTML = '';
    const items = state.queuedPrompts || [];
    els.queuePreview.classList.toggle('hidden', items.length === 0);
    items.forEach((q, idx) => {
      const chip = document.createElement('div');
      chip.className = 'queue-chip';

      const badge = document.createElement('span');
      badge.className = 'queue-chip-badge';
      badge.textContent = uiLabel('⏳', items.length > 1 ? `#${idx + 1}` : 'Queued');

      const txt = document.createElement('span');
      txt.className = 'queue-chip-text';
      const preview = (q.text || '').trim() || (q.imageCount ? `[${q.imageCount} image(s)]` : '');
      txt.textContent = preview;

      const rm = document.createElement('button');
      rm.type = 'button';
      rm.className = 'queue-chip-remove';
      rm.title = 'Remove queued message';
      rm.setAttribute('aria-label', 'Remove queued message');
      rm.textContent = '×';
      rm.addEventListener('click', () => {
        sendWS({ type: 'remove_queued_prompt', id: q.id });
      });

      chip.append(badge, txt, rm);
      els.queuePreview.appendChild(chip);
    });
  }

  // ========================================================================
  // Scrolling Behavior (Auto-scroll unless user scrolled up)
  // ========================================================================

  els.messagesScroll.addEventListener('scroll', () => {
    const el = els.messagesScroll;
    const distFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    state.autoScroll = distFromBottom < 80;
    els.btnScrollBottom.classList.toggle(
      'hidden',
      state.autoScroll || el.scrollHeight <= el.clientHeight + 80
    );
  });

  els.btnScrollBottom.addEventListener('click', () => {
    state.autoScroll = true;
    scrollToBottom(true);
  });

  function scrollToBottom(force = false) {
    if (!force && !state.autoScroll) return;
    requestAnimationFrame(() => {
      els.messagesScroll.scrollTop = els.messagesScroll.scrollHeight;
    });
  }

  // ========================================================================
  // Composer, Slash Commands, Quick Chips & Image Attachments
  // ========================================================================

  function updateSendEnabled() {
    const hasText = els.promptInput.value.trim().length > 0;
    const hasAtts = state.attachments.length > 0;
    els.btnSend.disabled = !hasText && !hasAtts;
  }

  function autoResizeInput() {
    const ta = els.promptInput;
    ta.style.height = 'auto';
    ta.style.height = Math.min(ta.scrollHeight, 150) + 'px';
  }

  els.promptInput.addEventListener('input', () => {
    autoResizeInput();
    updateSendEnabled();
    updateSlashPopover();
  });

  els.promptInput.addEventListener('keydown', (e) => {
    const slashOpen = !els.slashPopover.classList.contains('hidden') && state.slashItems.length > 0;
    if (slashOpen) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSlashIndex((state.slashIndex + 1) % state.slashItems.length);
        return;
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSlashIndex((state.slashIndex - 1 + state.slashItems.length) % state.slashItems.length);
        return;
      }
      if (e.key === 'Escape') {
        e.preventDefault();
        hideSlashPopover();
        return;
      }
      if (e.key === 'Tab') {
        e.preventDefault();
        const chosen = state.slashItems[state.slashIndex];
        if (chosen) applySlashCommand(chosen, { executeInstant: false });
        return;
      }
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        const chosen = state.slashItems[state.slashIndex];
        if (chosen) applySlashCommand(chosen, { executeInstant: true });
        return;
      }
    }

    if (e.key === 'Enter' && !e.shiftKey) {
      // On desktop Enter sends; on mobile soft keyboards Enter inserts newline unless enterkeyhint triggers
      const isTouch = window.matchMedia('(pointer: coarse)').matches;
      if (!isTouch) {
        e.preventDefault();
        submitPrompt();
      }
    }
  });

  // Global Escape handler for modals, drawer, and slash menu
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (voice && voice.isListening()) {
      voice.stop({ reason: 'manual' });
      e.preventDefault();
      return;
    }
    if (els.infoModal && !els.infoModal.classList.contains('hidden')) {
      closeInfoModal();
      e.preventDefault();
    } else if (els.loginModal && !els.loginModal.classList.contains('hidden')) {
      closeLoginModal();
      e.preventDefault();
    } else if (els.drawer && els.drawer.classList.contains('open')) {
      closeDrawer();
      e.preventDefault();
    } else if (state.settings.page) {
      settingsGoBack();
      e.preventDefault();
    } else if (els.slashPopover && !els.slashPopover.classList.contains('hidden')) {
      hideSlashPopover();
      e.preventDefault();
    }
  });

  els.btnSend.addEventListener('click', submitPrompt);
  els.btnStop.addEventListener('click', () => sendWS({ type: 'cancel' }));

  function submitPrompt() {
    if (voice && voice.isListening()) {
      voice.stop({ reason: 'send' });
    }
    const text = els.promptInput.value.trim();
    if (!text && !state.attachments.length) return;

    // Intercept instant local slash commands even when sent manually via button/Enter
    if (!state.attachments.length && text.startsWith('/')) {
      const cmdToken = text.slice(1).split(/\s+/)[0].toLowerCase();
      const rest = text.slice(1 + cmdToken.length).trim();
      if (cmdToken === 'artifact' || cmdToken === 'artifacts') {
        els.promptInput.value = '';
        autoResizeInput();
        hideSlashPopover();
        updateSendEnabled();
        runLocalSlashCommand('artifact', rest);
        return;
      }
      const localCmd = localSlashCommands.find((c) => c.name === cmdToken);
      if (localCmd && !rest) {
        els.promptInput.value = '';
        autoResizeInput();
        hideSlashPopover();
        updateSendEnabled();
        runLocalSlashCommand(localCmd.name);
        return;
      }
    }

    const ok = sendWS({
      type: 'prompt',
      text,
      images: state.attachments.map((a) => ({
        mimeType: a.mimeType,
        data: a.base64,
        textContent: a.textContent || null,
        name: a.name,
      })),
    });
    if (!ok) return;

    els.promptInput.value = '';
    autoResizeInput();
    state.attachments = [];
    renderAttachments();
    hideSlashPopover();
    updateSendEnabled();
  }

  // Quick-action chips
  document.querySelectorAll('.chip[data-prompt]').forEach((chip) => {
    chip.addEventListener('click', () => {
      els.promptInput.value = chip.getAttribute('data-prompt') || '';
      autoResizeInput();
      updateSendEnabled();
      submitPrompt();
    });
  });

  // Slash command menu (Local instant menus + ACP skills/workflows + HA shortcuts)
  const localSlashCommands = [
    {
      name: 'artifact',
      description: 'View artifacts produced in this conversation',
      tag: 'app',
      instant: true,
    },
    {
      name: 'usage',
      description: 'Show account quota usage & reset timers',
      tag: 'app',
      instant: true,
    },
    {
      name: 'model',
      description: 'Open model & thinking level selector',
      tag: 'app',
      instant: true,
    },
    { name: 'mode', description: 'Open execution mode selector', tag: 'app', instant: true },
    {
      name: 'settings',
      description: 'Open settings for agy, this chat and the add-on',
      tag: 'app',
      instant: true,
    },
    {
      name: 'conversations',
      description: 'Browse, resume, or delete conversations',
      tag: 'app',
      instant: true,
    },
    { name: 'new', description: 'Start a new conversation', tag: 'app', instant: true },
    {
      name: 'clear',
      description: 'Clear screen and start a new conversation',
      tag: 'app',
      instant: true,
    },
    { name: 'mcp', description: 'List configured MCP servers', tag: 'cli', instant: true },
    {
      name: 'plugins',
      description: 'List installed Antigravity plugins',
      tag: 'cli',
      instant: true,
    },
    {
      name: 'changelog',
      description: 'View Antigravity CLI release notes',
      tag: 'cli',
      instant: true,
    },
    {
      name: 'terminal',
      description: 'Switch to fallback Terminal shell',
      tag: 'app',
      instant: true,
    },
    { name: 'restart', description: 'Restart Antigravity ACP backend', tag: 'app', instant: true },
    {
      name: 'help',
      description: 'Show all slash commands & keyboard shortcuts',
      tag: 'app',
      instant: true,
    },
  ];

  const haQuickCommands = [
    {
      name: 'status',
      description: 'Check status of HA entities (e.g. /status climate)',
      tag: 'ha',
    },
    { name: 'debug', description: 'Inspect recent Home Assistant error logs', tag: 'ha' },
    { name: 'reload', description: 'Check and hot-reload HA automations & scripts', tag: 'ha' },
    { name: 'toggle', description: 'Toggle a Home Assistant entity', tag: 'ha' },
  ];

  function openInfoModal(title, bodyNodeOrHtml, { refreshCmd = null } = {}) {
    state.activeInfoCommand = refreshCmd;
    els.infoModalTitle.textContent = title;
    els.infoModalBody.innerHTML = '';
    if (typeof bodyNodeOrHtml === 'string') {
      els.infoModalBody.innerHTML = bodyNodeOrHtml;
    } else if (bodyNodeOrHtml) {
      els.infoModalBody.appendChild(bodyNodeOrHtml);
    }
    els.btnRefreshInfo.classList.toggle('hidden', !refreshCmd);
    els.infoModal.classList.remove('hidden');
  }

  function closeInfoModal() {
    els.infoModal.classList.add('hidden');
    state.activeInfoCommand = null;
  }

  els.btnCloseInfo.addEventListener('click', closeInfoModal);
  els.infoModal.addEventListener('click', (e) => {
    if (e.target === els.infoModal) closeInfoModal();
  });
  els.btnRefreshInfo.addEventListener('click', () => {
    if (state.activeInfoCommand) {
      runLocalSlashCommand(state.activeInfoCommand);
    }
  });

  function runLocalSlashCommand(name, arg = '') {
    if (name === 'artifact' || name === 'artifacts') {
      const targetName = String(arg || '').trim();
      if (targetName) {
        openArtifactDetail(targetName, state.sessionId);
      } else {
        openArtifactsModal(state.sessionId);
      }
      return;
    }
    if (name === 'new' || name === 'clear') {
      startNewChat();
      return;
    }
    if (name === 'model' || name === 'mode') {
      openSettings('session');
      return;
    }
    if (name === 'settings') {
      openSettings('index');
      return;
    }
    if (name === 'conversations') {
      openDrawer();
      setTimeout(() => els.sessionSearch.focus(), 120);
      return;
    }
    if (name === 'terminal') {
      openTerminalView();
      return;
    }
    if (name === 'restart') {
      showToast('Restarting ACP…');
      sendWS({ type: 'restart_acp' });
      return;
    }
    if (name === 'help') {
      renderHelpModal();
      return;
    }
    if (name === 'usage') {
      if (window.AgyAccounts) {
        window.AgyAccounts.openModal();
        return;
      }
    }
    if (name === 'usage' || name === 'mcp' || name === 'plugins' || name === 'changelog') {
      const titles = {
        usage: 'Quota & Usage',
        mcp: 'MCP Servers',
        plugins: 'Installed Plugins',
        changelog: 'Antigravity CLI Changelog',
      };
      openInfoModal(titles[name], `<p class="modal-muted">Loading /${escapeHtml(name)}…</p>`, {
        refreshCmd: name,
      });
      sendWS({ type: 'run_local_command', command: name });
    }
  }

  function renderLocalCommandResult(msg) {
    const cmd = msg.command || '';
    if (cmd === 'usage') {
      const wrap = document.createElement('div');
      wrap.className = 'usage-modal-content';
      const groups = msg.data && Array.isArray(msg.data.groups) ? msg.data.groups : [];
      if (groups.length) {
        groups.forEach((g) => {
          const grp = document.createElement('div');
          grp.className = 'usage-group';
          const hdr = document.createElement('div');
          hdr.className = 'usage-group-title';
          hdr.textContent = g.name || 'Models';
          grp.appendChild(hdr);
          if (g.description) {
            const sub = document.createElement('div');
            sub.className = 'usage-group-desc';
            sub.textContent = g.description;
            grp.appendChild(sub);
          }
          (g.buckets || []).forEach((b) => {
            const pct = Math.max(
              0,
              Math.min(100, Math.round(Number(b.remaining_fraction ?? 0) * 100))
            );
            const lvl = pct <= 20 ? 'low' : pct <= 50 ? 'mid' : 'high';
            const row = document.createElement('div');
            row.className = 'usage-bucket';

            const top = document.createElement('div');
            top.className = 'usage-bucket-top';
            const label = document.createElement('span');
            label.textContent = b.name || b.window || 'Limit';
            const val = document.createElement('span');
            val.className = 'usage-bucket-pct ' + lvl;
            val.textContent = `${pct}%`;
            top.append(label, val);

            const bar = document.createElement('div');
            bar.className = 'usage-bucket-bar';
            const fill = document.createElement('div');
            fill.className = 'usage-bucket-fill ' + lvl;
            fill.style.width = `${pct}%`;
            bar.appendChild(fill);

            row.append(top, bar);
            const resetNote =
              b.description || (b.reset_time ? `Resets ${formatResetTime(b.reset_time)}` : '');
            if (resetNote) {
              const note = document.createElement('div');
              note.className = 'usage-bucket-note';
              note.textContent = resetNote;
              row.appendChild(note);
            }
            grp.appendChild(row);
          });
          wrap.appendChild(grp);
        });
        if (msg.data && msg.data.description) {
          const foot = document.createElement('p');
          foot.className = 'usage-footnote';
          foot.textContent = msg.data.description;
          wrap.appendChild(foot);
        }
      } else {
        const pre = document.createElement('pre');
        pre.className = 'info-pre';
        pre.textContent = msg.text || 'No usage data available.';
        wrap.appendChild(pre);
      }
      openInfoModal('Quota & Usage', wrap, { refreshCmd: 'usage' });
      return;
    }

    const titles = {
      mcp: 'MCP Servers',
      plugins: 'Installed Plugins',
      changelog: 'Antigravity CLI Changelog',
    };
    const pre = document.createElement('pre');
    pre.className = 'info-pre';
    pre.textContent = msg.text || '(empty output)';
    openInfoModal(titles[cmd] || '/' + cmd, pre, { refreshCmd: cmd });
  }

  function formatResetTime(iso) {
    try {
      const dt = new Date(iso);
      const diffMs = dt.getTime() - Date.now();
      if (diffMs > 0) {
        const mins = Math.round(diffMs / 60000);
        const hrs = Math.floor(mins / 60);
        const remMins = mins % 60;
        if (hrs >= 24) return `in ${Math.floor(hrs / 24)}d ${hrs % 24}h`;
        if (hrs > 0) return `in ${hrs}h ${remMins}m`;
        return `in ${remMins}m`;
      }
      return dt.toLocaleString();
    } catch {
      return iso;
    }
  }

  function renderHelpModal() {
    const wrap = document.createElement('div');
    wrap.className = 'help-modal-content';

    const kbd = document.createElement('div');
    kbd.className = 'help-shortcuts';
    kbd.innerHTML =
      '<strong>Slash Menu Navigation:</strong> <code>↑</code> / <code>↓</code> move · <code>Enter</code> select/run · <code>Tab</code> autocomplete · <code>Esc</code> close';
    wrap.appendChild(kbd);

    const all = getAllSlashCommands();
    const list = document.createElement('div');
    list.className = 'help-cmd-list';
    all.forEach((cmd) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'help-cmd-row';
      const left = document.createElement('span');
      left.className = 'slash-name';
      left.textContent = '/' + cmd.name;
      const right = document.createElement('span');
      right.className = 'slash-desc';
      right.textContent = cmd.description || '';
      btn.append(left, right);
      btn.addEventListener('click', () => {
        closeInfoModal();
        applySlashCommand(cmd, { executeInstant: true });
      });
      list.appendChild(btn);
    });
    wrap.appendChild(list);
    openInfoModal('Slash Commands & Shortcuts', wrap);
  }

  function getAllSlashCommands() {
    const acpCmds = state.availableCommands.map((c) => ({
      name: c.name,
      description: c.description || '',
      tag: 'agy',
      instant: false,
    }));
    const merged = [...localSlashCommands, ...acpCmds, ...haQuickCommands];
    const seen = new Set();
    return merged.filter((c) => {
      if (!c.name || seen.has(c.name)) return false;
      seen.add(c.name);
      return true;
    });
  }

  function applySlashCommand(cmd, { executeInstant = true } = {}) {
    hideSlashPopover();
    if (cmd.instant && executeInstant) {
      els.promptInput.value = '';
      autoResizeInput();
      updateSendEnabled();
      runLocalSlashCommand(cmd.name);
      return;
    }
    els.promptInput.value = '/' + cmd.name + (cmd.instant ? '' : ' ');
    els.promptInput.focus();
    autoResizeInput();
    updateSendEnabled();
  }

  function setSlashIndex(idx) {
    if (!state.slashItems.length) return;
    state.slashIndex = Math.max(0, Math.min(idx, state.slashItems.length - 1));
    const nodes = els.slashPopover.querySelectorAll('.slash-item');
    nodes.forEach((el, i) => {
      const active = i === state.slashIndex;
      el.classList.toggle('selected', active);
      if (active) {
        el.scrollIntoView({ block: 'nearest' });
      }
    });
  }

  function updateSlashPopover() {
    const val = els.promptInput.value;
    if (!val.startsWith('/') || val.includes(' ')) {
      hideSlashPopover();
      return;
    }
    const q = val.slice(1).toLowerCase();
    const list = getAllSlashCommands().filter(
      (c) => c.name.toLowerCase().includes(q) || (c.description || '').toLowerCase().includes(q)
    );

    if (!list.length) {
      hideSlashPopover();
      return;
    }

    state.slashItems = list;
    state.slashIndex = 0;

    els.slashPopover.innerHTML = '';
    list.forEach((cmd, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'slash-item' + (idx === 0 ? ' selected' : '');
      const top = document.createElement('div');
      top.className = 'slash-item-top';
      const n = document.createElement('span');
      n.className = 'slash-name';
      n.textContent = '/' + cmd.name;
      top.appendChild(n);
      if (cmd.tag) {
        const tag = document.createElement('span');
        tag.className = 'slash-tag ' + cmd.tag;
        tag.textContent = cmd.tag;
        top.appendChild(tag);
      }
      const d = document.createElement('div');
      d.className = 'slash-desc';
      d.textContent = cmd.description || '';
      btn.append(top, d);
      btn.addEventListener('mouseenter', () => setSlashIndex(idx));
      btn.addEventListener('click', () => applySlashCommand(cmd, { executeInstant: true }));
      els.slashPopover.appendChild(btn);
    });
    els.slashPopover.classList.remove('hidden');
  }

  function hideSlashPopover() {
    els.slashPopover.classList.add('hidden');
    state.slashItems = [];
    state.slashIndex = 0;
  }

  els.btnSlash.addEventListener('click', () => {
    if (!els.slashPopover.classList.contains('hidden')) {
      hideSlashPopover();
      return;
    }
    if (!els.promptInput.value.startsWith('/')) {
      els.promptInput.value = '/' + els.promptInput.value;
    }
    els.promptInput.focus();
    updateSlashPopover();
  });

  // File & image attachments
  els.btnAttach.addEventListener('click', () => els.fileInput.click());
  els.fileInput.addEventListener('change', async () => {
    const files = Array.from(els.fileInput.files || []);
    for (const file of files.slice(0, 6)) {
      try {
        const att = await readAttachment(file);
        state.attachments.push(att);
      } catch {
        showToast(`Could not read ${file.name}`);
      }
    }
    els.fileInput.value = '';
    renderAttachments();
    updateSendEnabled();
  });

  function isTextAttachment(file) {
    const t = (file.type || '').toLowerCase();
    if (
      t.startsWith('text/') ||
      t.includes('json') ||
      t.includes('yaml') ||
      t.includes('xml') ||
      t.includes('javascript')
    ) {
      return true;
    }
    return /\.(txt|md|ya?ml|json|py|js|ts|tsx|jsx|css|html|sh|toml|ini|conf|log|csv|sql)$/i.test(
      file.name
    );
  }

  async function readAttachment(file) {
    if (isTextAttachment(file) && file.size <= 524288) {
      const textContent = await file.text();
      return {
        name: file.name,
        mimeType: file.type || 'text/plain',
        dataUrl: '',
        base64: '',
        textContent,
      };
    }
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = String(reader.result || '');
        const commaIdx = result.indexOf(',');
        resolve({
          name: file.name,
          mimeType: file.type || 'application/octet-stream',
          dataUrl: (file.type || '').startsWith('image/') ? result : '',
          base64: commaIdx >= 0 ? result.slice(commaIdx + 1) : result,
          textContent: '',
        });
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  function renderAttachments() {
    els.attachmentsPreview.innerHTML = '';
    els.attachmentsPreview.classList.toggle('hidden', state.attachments.length === 0);
    state.attachments.forEach((att, idx) => {
      const chip = document.createElement('div');
      chip.className = 'att-chip';
      if (att.dataUrl) {
        const img = document.createElement('img');
        img.src = att.dataUrl;
        img.alt = att.name;
        chip.appendChild(img);
      } else {
        const lbl = document.createElement('span');
        lbl.textContent = `📄 ${att.name}`;
        lbl.style.cssText =
          'font-size:12px;padding:0 6px;max-width:160px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;';
        chip.appendChild(lbl);
      }
      const rm = document.createElement('button');
      rm.className = 'att-remove';
      rm.textContent = '×';
      rm.addEventListener('click', () => {
        state.attachments.splice(idx, 1);
        renderAttachments();
        updateSendEnabled();
      });
      chip.append(rm);
      els.attachmentsPreview.appendChild(chip);
    });
  }

  // Initialize modular controllers & boot
  voice = voiceApi.createVoiceController({
    els,
    onUpdateRunningUI: updateRunningUI,
    showToast,
    autoResizeInput,
    updateSendEnabled,
  });
  artifacts = window.AgArtifacts.createArtifactsController({
    getSessionId: () => state.sessionId,
    sendWS,
    openInfoModal,
    showToast,
    markdown,
  });
  settingsCtrl = window.AgSettings.createSettingsController({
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
    onSelectUiTheme: setUiTheme,
    voice,
    voiceApi,
  });

  initSafeArea();
  initTheme();
  voice.syncButtonVisibility();
  connectWS();
})();
