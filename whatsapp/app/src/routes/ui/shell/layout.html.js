/**
 * Renders the HTML <head> section for the dashboard shell.
 * @returns {string}
 */
export function renderHead() {
  return `<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
    <title>WhatsApp Gateway - Home Assistant</title>
    <script>
      (function() {
        let p = window.location.pathname;
        if (!p.endsWith('/')) p += '/';
        let b = document.createElement('base');
        b.href = p;
        document.head.appendChild(b);
      })();
    </script>
    <meta name="theme-color" content="#00a884">
    <meta name="mobile-web-app-capable" content="yes">
    <meta name="apple-mobile-web-app-capable" content="yes">
    <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
    <meta name="apple-mobile-web-app-title" content="WA Gateway">
    <meta name="msapplication-TileColor" content="#00a884">
    <meta name="msapplication-TileImage" content="ui-assets/icon-144.png">
    <meta name="msapplication-config" content="none">

    <!-- Standard and Retina iOS Apple Touch Icons -->
    <link rel="apple-touch-icon" href="ui-assets/icon-180.png">
    <link rel="apple-touch-icon" sizes="152x152" href="ui-assets/icon-152.png">
    <link rel="apple-touch-icon" sizes="180x180" href="ui-assets/icon-180.png">
    <link rel="apple-touch-icon" sizes="192x192" href="ui-assets/icon-192.png">

    <!-- Multi-Resolution Favicons for Desktop & Android -->
    <link rel="icon" type="image/png" sizes="32x32" href="ui-assets/icon-32.png">
    <link rel="icon" type="image/png" sizes="16x16" href="ui-assets/icon-16.png">
    <link rel="icon" type="image/png" sizes="192x192" href="ui-assets/icon-192.png">
    <link rel="icon" type="image/png" sizes="512x512" href="ui-assets/icon-512.png">
    <link rel="manifest" href="ui-assets/manifest.webmanifest">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" crossorigin="anonymous" referrerpolicy="no-referrer">
    <link rel="stylesheet" href="ui-assets/styles.css">
    <link rel="stylesheet" href="ui-assets/styles/moderation.css">
</head>`;
}

/**
 * Renders the sidebar navigation and system properties summary.
 * @returns {string}
 */
export function renderSidebar() {
  return `    <aside class="sidebar">
        <div class="sidebar-header">
            <div class="logo">
                <i class="fab fa-whatsapp logo-icon" id="sidebar-logo-icon"></i>
                <div class="logo-text">
                    <span class="logo-title">WhatsApp Gateway</span>
                    <span class="logo-subtitle" id="logo-subtitle">Home Assistant</span>
                </div>
            </div>
            <button class="sidebar-toggle-btn" id="sidebar-toggle-btn" title="Toggle sidebar" onclick="toggleSidebar(event)">
                <i class="fas fa-bars" style="pointer-events:none;"></i>
            </button>
        </div>
        
        <nav class="nav-menu">
            <button class="nav-item active" data-tab="dashboard" data-tooltip="Dashboard" onclick="switchTab('dashboard')">
                <i class="fas fa-chart-pie nav-icon"></i>
                <span data-i18n="nav.status">Dashboard</span>
            </button>
            <button class="nav-item" data-tab="logs" data-tooltip="Daemon Logs" onclick="switchTab('logs')">
                <i class="fas fa-terminal nav-icon"></i>
                <span data-i18n="nav.logs">Daemon Logs</span>
            </button>
            <button class="nav-item" data-tab="chats" data-tooltip="Chats" onclick="switchTab('chats')">
                <i class="fas fa-comments nav-icon"></i>
                <span data-i18n="nav.chats">Chats</span>
            </button>
            <button class="nav-item" data-tab="moderation" data-tooltip="Group Moderation" onclick="switchTab('moderation')">
                <i class="fas fa-shield-alt nav-icon"></i>
                <span data-i18n="nav.moderation">Moderation</span>
            </button>
            <button class="nav-item" data-tab="telegram" data-tooltip="Telegram Bridge" onclick="switchTab('telegram')">
                <i class="fab fa-telegram-plane nav-icon"></i>
                <span data-i18n="nav.telegram">Telegram Bridge</span>
            </button>
            <a href="https://faserf.github.io/ha-whatsapp/" target="_blank" class="nav-item" data-tooltip="Documentation">
                <i class="fas fa-book nav-icon"></i>
                <span data-i18n="nav.docs">Documentation</span>
            </a>
            <a href="https://github.com/FaserF/ha-whatsapp" target="_blank" class="nav-item" data-tooltip="Integration Repo">
                <i class="fas fa-puzzle-piece nav-icon"></i>
                <span data-i18n="shell.integration_repo">Integration Repo</span>
            </a>
            <a id="ha-repo-link" href="https://github.com/FaserF/hassio-addons" target="_blank" class="nav-item" data-tooltip="HA App Repo">
                <i class="fas fa-cubes nav-icon"></i>
                <span data-i18n="shell.ha_app_repo">HA App Repo</span>
            </a>
            <a id="raw-logs-link" href="#" target="_blank" class="nav-item" data-tooltip="Raw Connection Logs">
                <i class="fas fa-file-alt nav-icon"></i>
                <span data-i18n="shell.raw_connection_logs">Raw Connection Logs</span>
            </a>
            <a id="full-logs-link" href="#" target="_top" class="nav-item" style="display:none;" data-tooltip="Full System Logs">
                <i class="fas fa-file-invoice nav-icon"></i>
                <span data-i18n="shell.full_system_logs">Full System Logs</span>
            </a>
        </nav>
        
        <div class="sidebar-footer">
            <div class="sys-info-title" data-i18n="shell.system_properties">System Properties</div>
            <div class="sys-info-text">
                <a href="#" onclick="openUpdateModal('addon'); return false;" class="sys-info-link">Addon: <span id="addon-version-sidebar" class="sys-info-val">...</span><span id="addon-update-badge" class="update-badge" style="display:none;" title="Update Available!" data-i18n-title="shell.update_available">⚡ Update</span></a>
                <a href="#" onclick="openUpdateModal('integration'); return false;" class="sys-info-link">Integration: <span id="int-version-sidebar" class="sys-info-val">...</span><span id="int-update-badge" class="update-badge" style="display:none;" title="Update Available!" data-i18n-title="shell.update_available">⚡ Update</span></a>
                <a href="#" onclick="openDependencyModal('Baileys'); return false;" class="sys-info-link">Baileys: <span id="baileys-version" class="sys-info-val">...</span> <span id="baileys-channel-badge" class="channel-badge" style="display:none;"></span><span id="baileys-update-badge" class="update-badge dep-badge" style="display:none;" title="Updated via Addon update" data-i18n-title="shell.updated_via_addon">⚡ Info</span></a>
                <a href="#" onclick="openDependencyModal('Node.js'); return false;" class="sys-info-link">Node: <span id="node-version" class="sys-info-val">...</span><span id="node-update-badge" class="update-badge dep-badge" style="display:none;" title="Updated via Addon update" data-i18n-title="shell.updated_via_addon">⚡ Info</span></a>
                <a href="#" onclick="openDependencyModal('Express'); return false;" class="sys-info-link">Express: <span id="express-version" class="sys-info-val">...</span><span id="express-update-badge" class="update-badge dep-badge" style="display:none;" title="Updated via Addon update" data-i18n-title="shell.updated_via_addon">⚡ Info</span></a>
                <a href="#" onclick="openDependencyModal('Alpine Linux'); return false;" class="sys-info-link">Alpine: <span id="alpine-version" class="sys-info-val">...</span><span id="alpine-update-badge" class="update-badge dep-badge" style="display:none;" title="Updated via Addon update" data-i18n-title="shell.updated_via_addon">⚡ Info</span></a>
            </div>
            <div class="sidebar-info-badge" id="sidebar-info-badge" data-tooltip="System Info Loading..." title="Click for System Properties" data-i18n-title="shell.system_properties_title" onclick="showSystemPropertiesModal()">
                <i class="fas fa-info"></i>
            </div>
        </div>
    </aside>`;
}

/**
 * Renders the top header bar including session and language selectors.
 * @param {string} sessionId
 * @param {(str: string) => string} escapeHtml
 * @returns {string}
 */
export function renderHeader(sessionId, escapeHtml) {
  return `        <header class="top-header">
            <div class="header-left" style="display:flex;align-items:center;gap:12px;">
                <h1 class="header-title" id="page-title">Dashboard</h1>
            </div>
            <div class="header-actions">
                <button id="pwa-install-btn" class="btn btn-primary btn-sm" style="display:none; align-items:center; gap:6px; font-weight:600; padding:6px 12px; border-radius:8px;" onclick="triggerPwaInstall()" title="Install WhatsApp Gateway as App" data-i18n-title="pwa.install_tooltip"><i class="fas fa-download"></i> <span data-i18n="pwa.install_btn">Install App</span></button>
                <div class="session-selector-container">
                    <span class="session-label" data-i18n="shell.session_label">Session:</span>
                    <select id="session-select" class="session-select" onchange="switchSession(this.value)">
                        <option value="${escapeHtml(sessionId)}">${escapeHtml(sessionId)}</option>
                    </select>
                </div>
                <div class="language-selector-container" style="display:flex;align-items:center;gap:6px;">
                    <i class="fas fa-globe" style="color:var(--text-muted);font-size:14px;"></i>
                    <select id="language-select" class="session-select" style="min-width:85px;" onchange="setAppLanguage(this.value)">
                        <option value="de" data-i18n="languages.de">🇩🇪 DE</option>
                        <option value="en" data-i18n="languages.en">🇬🇧 EN</option>
                        <option value="it" data-i18n="languages.it">🇮🇹 IT</option>
                        <option value="fr" data-i18n="languages.fr">🇫🇷 FR</option>
                    </select>
                </div>
                <button id="theme-toggle" class="theme-toggle" title="Toggle Light/Dark Mode" data-i18n-title="shell.toggle_theme_title" onclick="toggleTheme()">🌓</button>
            </div>
        </header>`;
}
