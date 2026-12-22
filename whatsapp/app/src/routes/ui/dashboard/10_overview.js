// Dashboard Overview & Status Polling

function isNewerVersion(curr, latest) {
  if (!curr || !latest) return false;
  const parseSemver = (v) => {
    const clean = String(v).replace(/^v/i, '').trim().split('+')[0];
    if (!clean || clean.toLowerCase() === 'unknown') return null;
    let core = clean;
    let pre = '';
    const dashIdx = clean.indexOf('-');
    if (dashIdx !== -1) {
      core = clean.slice(0, dashIdx);
      pre = clean.slice(dashIdx + 1);
    } else {
      const compact = clean.match(/^(\d+\.\d+\.\d+)([a-zA-Z]+\.?\d*)$/);
      if (compact) {
        core = compact[1];
        pre = compact[2];
      }
    }
    if (!/^\d+(\.\d+)*$/.test(core)) return null;
    const coreParts = core.split('.').map((p) => parseInt(p, 10) || 0);
    while (coreParts.length < 3) coreParts.push(0);
    const preTokens = pre
      ? (pre.match(/[a-zA-Z]+|\d+/g) || []).map((t) =>
          /^\d+$/.test(t) ? Number(t) : t.toLowerCase()
        )
      : [];
    return { coreParts, preTokens };
  };
  const a = parseSemver(curr);
  const b = parseSemver(latest);
  if (!a || !b) return false;
  const maxCore = Math.max(a.coreParts.length, b.coreParts.length);
  for (let i = 0; i < maxCore; i++) {
    const valC = a.coreParts[i] || 0;
    const valL = b.coreParts[i] || 0;
    if (valL > valC) return true;
    if (valL < valC) return false;
  }
  if (a.preTokens.length === 0 && b.preTokens.length === 0) return false;
  if (a.preTokens.length === 0) return false;
  if (b.preTokens.length === 0) return true;
  const weight = (t) =>
    ({ dev: 0, nightly: 0, canary: 1, alpha: 2, a: 2, beta: 3, b: 3, rc: 4 })[t] ?? 2;
  const maxPre = Math.max(a.preTokens.length, b.preTokens.length);
  for (let i = 0; i < maxPre; i++) {
    const ta = a.preTokens[i];
    const tb = b.preTokens[i];
    if (ta === undefined) return true;
    if (tb === undefined) return false;
    if (ta === tb) continue;
    if (typeof ta === 'number' && typeof tb === 'number') return tb > ta;
    if (typeof ta !== typeof tb) return typeof tb !== 'number';
    const wa = weight(ta);
    const wb = weight(tb);
    if (wa !== wb) return wb > wa;
    return tb > ta;
  }
  return false;
}

let _isUpdatingDashboard = false;
async function updateDashboard() {
  if (_isUpdatingDashboard) return;
  _isUpdatingDashboard = true;
  try {
    let response;
    try {
      response = await fetch(basePath + 'api/dashboard?session_id=' + currentSession, {
        headers: { Accept: 'application/json' },
      });
    } catch (netErr) {
      console.warn('⚡ Network error fetching dashboard API:', netErr);
      const badge = document.getElementById('status-badge');
      if (badge) {
        badge.className = 'status-badge disconnected';
        badge.textContent = window.t
          ? window.t('dashboard.status_connection_error')
          : 'Connection Error ⚠️';
      }
      return;
    }

    if (!response.ok) {
      const diagCard = document.getElementById('card-diagnostics');
      if (diagCard) diagCard.style.display = 'block';
      const badge = document.getElementById('status-badge');
      if (badge) {
        badge.className = 'status-badge disconnected';
        if (response.status === 403) {
          badge.textContent = window.t
            ? window.t('dashboard.status_access_blocked')
            : 'Access Blocked (403) ⛔';
        } else {
          badge.textContent = window.t
            ? window.t('dashboard.status_api_error', { status: response.status })
            : 'API Error (' + response.status + ') ⚠️';
        }
      }
      return;
    }

    const diagCard = document.getElementById('card-diagnostics');
    if (diagCard) diagCard.style.display = 'none';
    const data = await response.json();
    isConnected = data.isConnected;

    // Update footer session info
    const footerSessionId = document.getElementById('footer-session-id');
    const footerSessionStatus = document.getElementById('footer-session-status');
    if (footerSessionId) footerSessionId.textContent = data.sessionId || currentSession;
    if (footerSessionStatus)
      footerSessionStatus.textContent = data.isConnected
        ? window.t
          ? window.t('dashboard.connected')
          : 'Connected'
        : window.t
          ? window.t('dashboard.disconnected')
          : 'Disconnected';

    // Version elements
    const setElText = (id, text) => {
      const el = document.getElementById(id);
      if (el) el.textContent = text;
    };
    setElText('node-version', data.nodeVersion || 'N/A');
    setElText('alpine-version', data.alpineVersion || 'N/A');
    setElText('addon-version-sidebar', data.addonVersion || 'N/A');
    setElText('int-version-sidebar', data.integrationVersion || 'N/A');
    setElText('baileys-version', data.baileysVersion || 'N/A');
    const baileysChannelBadge = document.getElementById('baileys-channel-badge');
    const baileysChannel =
      data.baileysChannel && data.baileysChannel !== 'unknown' ? data.baileysChannel : '';
    if (baileysChannelBadge) {
      if (baileysChannel) {
        baileysChannelBadge.textContent = baileysChannel;
        baileysChannelBadge.className = `channel-badge ${baileysChannel}`;
        baileysChannelBadge.style.display = 'inline-flex';
      } else {
        baileysChannelBadge.style.display = 'none';
      }
    }
    setElText('express-version', data.expressVersion || 'N/A');

    const infoBadge = document.getElementById('sidebar-info-badge');
    if (infoBadge) {
      const baileysLabel = baileysChannel
        ? `${data.baileysVersion || 'N/A'} (${baileysChannel})`
        : data.baileysVersion || 'N/A';
      infoBadge.setAttribute(
        'data-tooltip',
        `Addon: ${data.addonVersion || 'N/A'}\nIntegration: ${data.integrationVersion || 'N/A'}\nBaileys: ${baileysLabel}\nNode: ${data.nodeVersion || 'N/A'}\nExpress: ${data.expressVersion || 'N/A'}\nAlpine: ${data.alpineVersion || 'N/A'}`
      );
    }

    window._latestReleaseData = data;

    // isNewerVersion is defined at the top-level scope above

    const hasAddonUpdate = isNewerVersion(data.addonVersion, data.latestAddonVersion);
    const hasIntUpdate = isNewerVersion(data.integrationVersion, data.latestIntegrationVersion);

    const addonBadge = document.getElementById('addon-update-badge');
    if (addonBadge) addonBadge.style.display = hasAddonUpdate ? 'inline-flex' : 'none';

    const intBadge = document.getElementById('int-update-badge');
    if (intBadge) intBadge.style.display = hasIntUpdate ? 'inline-flex' : 'none';

    ['baileys', 'node', 'express', 'alpine'].forEach((dep) => {
      const depBadge = document.getElementById(`${dep}-update-badge`);
      if (depBadge) depBadge.style.display = hasAddonUpdate ? 'inline-flex' : 'none';
    });

    const devBanner = document.getElementById('dev-banner');
    if (devBanner) devBanner.style.display = data.isDev ? 'flex' : 'none';

    // Standalone mode adjustments
    const hostUriLabel = document.getElementById('label-host-uri');
    if (hostUriLabel) {
      hostUriLabel.textContent = data.isStandalone
        ? window.t
          ? window.t('dashboard.gateway_host_domain')
          : 'Gateway Host / Domain URI'
        : window.t
          ? window.t('dashboard.addon_host_uri')
          : 'Addon Host URI';
    }
    const setupCardTitle = document.getElementById('setup-card-title');
    if (setupCardTitle) {
      setupCardTitle.innerHTML = data.isStandalone
        ? '<i class="fas fa-network-wired"></i> ' +
          (window.t ? window.t('dashboard.connection_setup') : 'Connection Setup')
        : '<i class="fas fa-home"></i> ' +
          (window.t ? window.t('dashboard.ha_setup') : 'Home Assistant Setup');
    }
    if (data.isStandalone) {
      document.title = 'WhatsApp Gateway';
      const subtitle = document.getElementById('logo-subtitle');
      if (subtitle)
        subtitle.textContent = window.t ? window.t('dashboard.standalone') : 'Standalone';
      const haRepoLink = document.getElementById('ha-repo-link');
      if (haRepoLink) {
        const span = haRepoLink.querySelector('span');
        if (span)
          span.textContent = window.t ? window.t('dashboard.project_repo') : 'Project Repository';
      }
    }

    // Ingress config logs link
    const slug = data.addonSlug || 'unknown';
    const fullLogsLink = document.getElementById('full-logs-link');
    if (fullLogsLink) {
      const isIngress = window.location.pathname.includes('/api/hassio_ingress/');
      if (isIngress && !data.isStandalone) {
        fullLogsLink.style.display = 'flex';
        fullLogsLink.href = '/config/app/' + slug + '/logs';
      } else {
        fullLogsLink.style.display = 'none';
      }
    }

    // Session drop-down list
    const select = document.getElementById('session-select');
    let options = '';
    let hasMatchingActiveSession = false;

    (data.sessionList || []).forEach((s) => {
      if (s.id === currentSession && s.connected) hasMatchingActiveSession = true;
      const isSelected = s.id === currentSession ? 'selected' : '';
      const icon = s.connected ? '\u2705' : '\u274C';
      options +=
        '<option value="' + s.id + '" ' + isSelected + '>' + s.id + ' (' + icon + ')</option>';
    });
    // Only overwrite select if we got at least one option — prevents losing the current session
    // option when the API returns an empty list (e.g. transient error or first poll).
    if (select && options) select.innerHTML = options;

    // Passkey notifications
    const pkBanner = document.getElementById('passkey-banner');
    if (pkBanner) pkBanner.style.display = data.passkeyDetected ? 'flex' : 'none';

    // Connection status details
    const badge = document.getElementById('status-badge');
    if (badge) {
      badge.className =
        'status-badge ' +
        (data.isConnected
          ? 'connected'
          : data.currentQR
            ? 'waiting'
            : data.isConnecting
              ? 'waiting'
              : 'disconnected');
      badge.textContent = data.isConnected
        ? window.t
          ? window.t('dashboard.status_connected')
          : 'Connected \u2705'
        : data.currentQR
          ? window.t
            ? window.t('dashboard.status_scan_qr')
            : 'Scan QR Code \uD83D\uDCF1'
          : data.isConnecting
            ? window.t
              ? window.t('dashboard.status_connecting')
              : 'Connecting... \u23F3'
            : data.disconnectReason === 'logged_out'
              ? window.t
                ? window.t('dashboard.status_logged_out')
                : 'Logged Out \uD83D\uDEAB'
              : window.t
                ? window.t('dashboard.status_disconnected')
                : 'Disconnected \u274C';
    }
    const discReason = document.getElementById('disconnect-reason');
    if (discReason) {
      discReason.textContent = data.currentQR
        ? ''
        : data.disconnectReason
          ? window.t
            ? window.t('dashboard.reason_label', { reason: data.disconnectReason })
            : 'Reason: ' + data.disconnectReason
          : '';
    }

    // QR setup or visual spinner loader
    const qrContainer = document.getElementById('qr-container');
    const initPlaceholder = document.getElementById('init-placeholder');
    if (!data.isConnected && data.currentQR) {
      if (qrContainer) qrContainer.style.display = 'flex';
      if (initPlaceholder) initPlaceholder.style.display = 'none';
      const qrImg = document.getElementById('qr-code');
      if (qrImg) qrImg.src = data.currentQR;
    } else if (!data.isConnected && !data.currentQR) {
      if (qrContainer) qrContainer.style.display = 'none';
      if (initPlaceholder) initPlaceholder.style.display = 'flex';
      // Show recent connection log in the placeholder so user can see what is happening
      const logEl = document.getElementById('init-log-text');
      if (logEl) {
        logEl.textContent =
          data.connectionLogs && data.connectionLogs.length > 0
            ? data.connectionLogs[0].msg || ''
            : window.t
              ? window.t('dashboard.waiting_qr')
              : 'Waiting for QR code...';
      }
    } else {
      if (qrContainer) qrContainer.style.display = 'none';
      if (initPlaceholder) initPlaceholder.style.display = 'none';
    }

    // Metadata details
    const whStatus = document.getElementById('webhook-status');
    if (whStatus) {
      whStatus.textContent = data.webhookEnabled
        ? window.t
          ? window.t('dashboard.webhook_enabled')
          : 'Enabled'
        : window.t
          ? window.t('dashboard.webhook_disabled')
          : 'Disabled';
      whStatus.style.color = data.webhookEnabled ? 'var(--primary)' : 'var(--danger)';
    }
    setElText(
      'webhook-url',
      data.webhookUrl || (window.t ? window.t('dashboard.not_configured') : 'Not Configured')
    );

    // Connected account fields
    const hasDevice = data.isConnected && data.deviceInfo && data.deviceInfo.number;
    const devGrid = document.getElementById('device-info-grid');
    if (devGrid) devGrid.style.display = hasDevice ? 'grid' : 'none';
    const noDevMsg = document.getElementById('no-device-msg');
    if (noDevMsg) noDevMsg.style.display = hasDevice ? 'none' : 'block';

    if (hasDevice) {
      setElText('device-name', data.deviceInfo.name || '—');
      setElText('device-number', '+' + data.deviceInfo.number);
      setElText('device-session', data.sessionId || 'default');
      const statusEl = document.getElementById('device-status');
      if (statusEl) {
        statusEl.textContent = data.deviceInfo.status
          ? `"${data.deviceInfo.status}"`
          : window.t
            ? window.t('dashboard.no_profile_status')
            : 'No profile status set';
      }
    }

    _renderDashboardStats(data, setElText);
    _renderDashboardStreams(data);

    // Update Auto Responder Card Status
    if (typeof loadAutoResponderConfig === 'function') {
      loadAutoResponderConfig();
    }

    // Update Missed Messages Card Status
    if (typeof loadDashboardMissedMessagesConfig === 'function') {
      loadDashboardMissedMessagesConfig();
    }
  } catch (e) {
    console.error('❌ updateDashboard error:', e);
    const badge = document.getElementById('status-badge');
    if (badge) {
      badge.className = 'status-badge disconnected';
      badge.textContent = window.t ? window.t('dashboard.ui_render_error') : 'UI Render Error ⚠️';
    }
  } finally {
    _isUpdatingDashboard = false;
  }
}
