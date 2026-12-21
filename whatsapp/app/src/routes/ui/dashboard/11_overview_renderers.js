// Dashboard Overview Render Helpers (Stats, Uptime & Activity Streams)

function _renderDashboardStats(data, setElText) {
    // Stats properties
    const stats = data.stats || {};
    const lifetimeSent = stats.lifetime_sent != null ? stats.lifetime_sent : stats.sent || 0;
    const lifetimeReceived =
      stats.lifetime_received != null ? stats.lifetime_received : stats.received || 0;
    const lifetimeFailed =
      stats.lifetime_failed != null ? stats.lifetime_failed : stats.failed || 0;
    const lifetimeReconnects =
      stats.lifetime_reconnects != null
        ? stats.lifetime_reconnects
        : (stats.totalReconnects ?? data.reconnectAttempts ?? 0);

    setElText('stat-sent', lifetimeSent);
    setElText('stat-received', lifetimeReceived);
    setElText('stat-failed', lifetimeFailed);

    setElText('stat-sent-sub', stats.sent || 0);
    setElText('stat-received-sub', stats.received || 0);
    setElText('stat-failed-sub', stats.failed || 0);

    const updateBadge = (id, lifetime, sessionCount) => {
      const el = document.getElementById(id);
      if (el) {
        if (lifetime > sessionCount) {
          el.style.display = 'inline-block';
          el.textContent = window.t
            ? window.t('dashboard.total_label', { count: lifetime })
            : `Total: ${lifetime}`;
        } else {
          el.style.display = 'none';
        }
      }
    };
    updateBadge('stat-sent-total', lifetimeSent, stats.sent || 0);
    updateBadge('stat-received-total', lifetimeReceived, stats.received || 0);
    updateBadge('stat-failed-total', lifetimeFailed, stats.failed || 0);

    // Uptime: prefer start_time from stats (epoch ms), fall back to server process uptime
    let uptimeStr = '00:00:00';
    let startTimeMs = stats.start_time || 0;
    if (startTimeMs > 0) {
      const diffSec = Math.max(0, Math.floor((Date.now() - startTimeMs) / 1000));
      const hrs = String(Math.floor(diffSec / 3600)).padStart(2, '0');
      const mins = String(Math.floor((diffSec % 3600) / 60)).padStart(2, '0');
      const secs = String(diffSec % 60).padStart(2, '0');
      uptimeStr = `${hrs}:${mins}:${secs}`;
    } else if (data.uptimeSeconds > 0) {
      const diffSec = data.uptimeSeconds;
      startTimeMs = Date.now() - diffSec * 1000;
      const hrs = String(Math.floor(diffSec / 3600)).padStart(2, '0');
      const mins = String(Math.floor((diffSec % 3600) / 60)).padStart(2, '0');
      const secs = String(diffSec % 60).padStart(2, '0');
      uptimeStr = `${hrs}:${mins}:${secs}`;
    }
    setElText('val-uptime', uptimeStr);

    const sessionReconnects = stats.totalReconnects ?? data.reconnectAttempts ?? 0;
    const sinceRestartText = window.t ? window.t('dashboard.since_restart') : 'since restart';
    setElText(
      'val-reconnects',
      lifetimeReconnects > sessionReconnects
        ? `${lifetimeReconnects} (${sessionReconnects} ${sinceRestartText})`
        : `${sessionReconnects}`
    );

    const startedAtEl = document.getElementById('val-started-at');
    if (startedAtEl && startTimeMs > 0) {
      const d = new Date(startTimeMs);
      const dateStr = d.toLocaleDateString(undefined, {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      });
      const timeStr = d.toLocaleTimeString(undefined, {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });
      const formattedTime = `${dateStr} ${timeStr}`;
      startedAtEl.textContent = window.t
        ? window.t('dashboard.addon_started_at', { time: formattedTime })
        : `Addon started on ${formattedTime}`;
    }
}

function _renderDashboardStreams(data) {
    // Render streams lists (always escape content to prevent XSS)
    const esc = (v) =>
      String(v == null ? '' : v)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');

    const setElHtml = (id, html) => {
      const el = document.getElementById(id);
      if (el) el.innerHTML = html;
    };

    setElHtml(
      'list-sent',
      (data.recentSent || []).length
        ? data.recentSent
            .map(
              (m) =>
                '<div class="history-item">' +
                '<span class="history-time">' +
                esc(m.timestamp) +
                '</span>' +
                '<span class="history-target">' +
                (window.t ? window.t('dashboard.to_prefix') : 'To: ') +
                esc(m.target) +
                '</span>' +
                '<div class="history-msg">' +
                esc(m.message) +
                '</div>' +
                '</div>'
            )
            .join('')
        : `<div class="empty-state">${window.t('dashboard.no_sent')}</div>`
    );

    setElHtml(
      'list-received',
      (data.recentReceived || []).length
        ? data.recentReceived
            .map(
              (m) =>
                '<div class="history-item">' +
                '<span class="history-time">' +
                esc(m.timestamp) +
                '</span>' +
                '<span class="history-sender">' +
                (window.t ? window.t('dashboard.from_prefix') : 'From: ') +
                esc(m.sender) +
                '</span>' +
                '<div class="history-msg">' +
                esc(m.message) +
                '</div>' +
                '</div>'
            )
            .join('')
        : `<div class="empty-state">${window.t('dashboard.no_received')}</div>`
    );

    setElHtml(
      'list-failures',
      (data.recentFailures || []).length
        ? data.recentFailures
            .map(
              (m) =>
                '<div class="history-item failure">' +
                '<span class="history-time">' +
                esc(m.timestamp) +
                '</span>' +
                '<span class="history-target">' +
                (window.t ? window.t('dashboard.target_prefix') : 'Target: ') +
                esc(m.target) +
                '</span>' +
                '<div class="history-msg">' +
                esc(m.message) +
                '</div>' +
                '<div class="history-reason">' +
                (window.t ? window.t('dashboard.error_prefix') : 'Error: ') +
                esc(m.reason) +
                '</div>' +
                '</div>'
            )
            .join('')
        : `<div class="empty-state">${window.t('dashboard.no_failures')}</div>`
    );
}