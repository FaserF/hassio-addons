import express from 'express';
import path from 'path';
import os from 'os';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { uiAuthMiddleware } from '../../middleware.js';
import { getSession, sanitizeSessionId, sessions, signalInterest } from '../../session.js';
import { API_TOKEN, PORT, DATA_DIR } from '../../config.js';
import { connectToWhatsApp } from '../../whatsapp/connection.js';

import dashboardView from './views/dashboard.html.js';
import logsView from './views/logs.html.js';
import chatsView from './views/chats.html.js';
import moderationView from './views/moderation.html.js';
import telegramView from './views/telegram.html.js';
import { registerCssBundleRoutes } from './shell/css_bundle.js';
import { renderHead, renderSidebar, renderHeader } from './shell/layout.html.js';
import { renderShellModals } from './shell/modals.html.js';

const uiDir = path.dirname(fileURLToPath(import.meta.url));
const distUiDir = path.resolve(uiDir, '../../../dist-ui');
const distUiIndex = path.join(distUiDir, 'index.html');

/**
 * Returns the best available local IPv4 address.
 * Prefers private ranges (192.168.x.x, 10.x.x.x, 172.16-31.x.x),
 * then any non-loopback IPv4, then hostname, then 127.0.0.1.
 */
function getLocalIP() {
  const nets = os.networkInterfaces();
  let fallback = null;
  const privateRanges = [/^192\.168\./, /^10\./, /^172\.(1[6-9]|2[0-9]|3[01])\./];
  for (const iface of Object.values(nets)) {
    for (const addr of iface || []) {
      if (addr.family !== 'IPv4' || addr.internal) continue;
      if (addr.address.startsWith('169.254.')) continue; // link-local
      if (privateRanges.some((re) => re.test(addr.address))) return addr.address;
      if (!fallback) fallback = addr.address;
    }
  }
  return fallback || os.hostname() || '127.0.0.1';
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

import loginView from './views/login.html.js';

export function registerUIRoutes(app) {
  app.get('/login', (req, res) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    if (fs.existsSync(distUiIndex)) {
      return res.sendFile(distUiIndex);
    }
    res.send(loginView());
  });

  if (fs.existsSync(path.join(distUiDir, 'assets'))) {
    app.use('/assets', express.static(path.join(distUiDir, 'assets'), { maxAge: '7d' }));
  }

  // Serve VitePWA & root static assets (manifest, sw.js, sw-custom.js, icons, workbox-*.js)
  // Enforce no-store on SW and manifest files so updates propagate immediately.
  if (fs.existsSync(distUiDir)) {
    const noStoreFiles = new Set([
      '/sw.js',
      '/sw-custom.js',
      '/manifest.webmanifest',
      '/registerSW.js',
      '/index.html',
    ]);
    app.use(
      express.static(distUiDir, {
        index: false,
        maxAge: '7d',
        setHeaders(res, filePath) {
          const base = '/' + path.basename(filePath);
          if (noStoreFiles.has(base) || /^\/workbox-.*\.js$/.test(base)) {
            res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
            res.setHeader('Pragma', 'no-cache');
            res.setHeader('Expires', '0');
          }
        },
      })
    );
  }

  registerCssBundleRoutes(app, uiDir);

  // Serve static assets for the UI with no-cache headers to prevent browser caching stale JS/CSS
  app.use(
    '/ui-assets',
    (req, res, next) => {
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
      res.setHeader('Pragma', 'no-cache');
      res.setHeader('Expires', '0');
      next();
    },
    express.static(uiDir, { maxAge: 0, etag: false })
  );

  app.get('/', uiAuthMiddleware, (req, res) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');

    // Ensure all sessions from disk are loaded into memory map before resolving default active session
    const sessionsDir = path.join(path.dirname(uiDir), '../data', 'sessions');
    // Also check standard DATA_DIR path
    try {
      const dataSessionsDir = path.join(process.env.DATA_DIR || '/data', 'sessions');
      const targetDir = fs.existsSync(dataSessionsDir)
        ? dataSessionsDir
        : fs.existsSync(sessionsDir)
          ? sessionsDir
          : null;
      if (targetDir) {
        const sDirs = fs.readdirSync(targetDir);
        for (const sDir of sDirs) {
          const fullPath = path.join(targetDir, sDir);
          if (fs.statSync(fullPath).isDirectory()) {
            getSession(sDir);
          }
        }
      }
    } catch (e) {}

    let sessionId = req.query.session_id;
    if (!sessionId) {
      const connectedSession = Array.from(sessions.values()).find((s) => s.isConnected);
      if (connectedSession) {
        sessionId = connectedSession.id;
      } else if (sessions.has('default')) {
        sessionId = 'default';
      } else if (sessions.size > 0) {
        sessionId = Array.from(sessions.keys())[0];
      } else {
        sessionId = 'default';
      }
    }
    sessionId = sanitizeSessionId(sessionId);

    // Signal interest so the WhatsApp connection starts (QR code generation, reconnect, etc.)
    // Wrapped in try-catch so any error here never prevents the page from loading.
    try {
      signalInterest(sessionId, connectToWhatsApp);
    } catch (e) {
      // Non-fatal: page still renders, connection attempt is best-effort
    }

    if (fs.existsSync(distUiIndex)) {
      return res.sendFile(distUiIndex);
    }
    res.send(renderDashboard(sessionId));
  });
}

/**
 * Renders the full dashboard HTML page, including the language selector.
 * @param {string} sessionId - Active WhatsApp session identifier.
 * @returns {string} HTML document.
 */
export function renderDashboard(sessionId) {
  const readSortedDir = (subDir) =>
    fs
      .readdirSync(path.join(uiDir, subDir))
      .filter((f) => f.endsWith('.js'))
      .sort()
      .map((f) => fs.readFileSync(path.join(uiDir, subDir, f), 'utf8'))
      .join('\n\n');

  return `<!DOCTYPE html>
<html lang="en" data-faserf-theme="dark">
${renderHead()}
<body>
  <div class="app-layout">
    ${renderSidebar()}

    <main class="main-content">
        ${renderHeader(sessionId, escapeHtml)}

        <div class="content-body">
            <div id="dev-banner" class="banner banner-warning" style="display:none;">
                <i class="fas fa-exclamation-triangle banner-warning-icon"></i>
                <div>
                    <strong data-i18n="shell.dev_banner_title">Development / Beta Release Active</strong><br>
                    <span data-i18n="shell.dev_banner_desc">You are running a beta or edge version of the gateway. Some settings may behave experimentally.</span>
                </div>
            </div>

            <div id="passkey-banner" class="banner banner-warning" style="display:none;">
                <i class="fas fa-key banner-warning-icon"></i>
                <div>
                    <strong data-i18n="shell.passkey_req_title">WhatsApp Passkey Requirement Detected</strong><br>
                    <span data-i18n="shell.passkey_req_desc">Your account has passkeys active which restricts Baileys pairing. Open WhatsApp Settings &rarr; Account &rarr; Passkeys and remove them to pair this daemon. Click restart afterward.</span>
                </div>
            </div>

            ${dashboardView({ PORT, API_TOKEN, getLocalIP })}

            ${logsView()}

            ${chatsView()}

            ${moderationView()}

            ${telegramView()}

            <footer class="footer-info">
                <span data-i18n="shell.footer_gateway">WhatsApp Gateway</span> &bull; <span data-i18n="shell.session_label">Session:</span> <strong id="footer-session-id" style="color:var(--text-main);">...</strong> (<span id="footer-session-status">...</span>)
            </footer>
        </div>
    </main>
  </div>

  ${renderShellModals()}

  <script>
    var currentSession = ${JSON.stringify(sessionId)};
    var apiToken = ${JSON.stringify(API_TOKEN)};
    var isConnected = false;
    var lastLogText = '';
    var activeChatJid = null;
    var allChats = [];
    var isChatTabActive = false;

    const getBasePath = () => {
        try {
            let path = window.location.pathname.replace(/#.*$/, '');
            if (!path.endsWith('/')) {
                path += '/';
            }
            return path;
        } catch (e) {
            return '/';
        }
    };
    var basePath = getBasePath();

    ${fs.readFileSync(path.join(uiDir, 'helpers.js'), 'utf8')}
    ${readSortedDir('dashboard')}
    ${readSortedDir('chat')}
    ${fs.readFileSync(path.join(uiDir, 'shell', 'client_routing.js'), 'utf8')}
    ${fs.readFileSync(path.join(uiDir, 'shell', 'client_shell.js'), 'utf8')}
  </script>
</body>
</html>`;
}
