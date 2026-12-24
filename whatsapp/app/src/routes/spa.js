import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { uiAuthMiddleware } from '../middleware.js';
import { getSession, sanitizeSessionId, sessions, signalInterest } from '../session.js';
import { connectToWhatsApp } from '../whatsapp/connection.js';

const routesDir = path.dirname(fileURLToPath(import.meta.url));
const distUiDir = path.resolve(routesDir, '../../dist-ui');
const distUiIndex = path.join(distUiDir, 'index.html');

const NO_STORE_FILES = new Set([
  '/sw.js',
  '/sw-custom.js',
  '/manifest.webmanifest',
  '/registerSW.js',
  '/index.html',
]);

function setNoStoreHeaders(res) {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
}

export function renderMissingBuildHtml() {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>WhatsApp Gateway</title>
    <style>
      :root {
        color-scheme: light dark;
        --faserf-bg: light-dark(oklch(0.985 0 0), oklch(0.141 0.005 286));
        --faserf-surface: light-dark(oklch(1 0 0), oklch(0.178 0.006 286));
        --faserf-border: light-dark(oklch(0.141 0.005 286 / 0.12), oklch(1 0 0 / 0.12));
        --faserf-text: light-dark(oklch(0.141 0.005 286), oklch(0.985 0 0));
        --faserf-text-muted: light-dark(oklch(0.442 0.015 286), oklch(0.712 0.012 286));
        --faserf-accent: light-dark(oklch(0.48 0.14 165), oklch(0.64 0.16 165));
      }
      body {
        margin: 0;
        min-height: 100dvh;
        display: grid;
        place-items: center;
        padding: 1.5rem;
        background: var(--faserf-bg);
        color: var(--faserf-text);
        font-family: "IBM Plex Sans", system-ui, -apple-system, sans-serif;
      }
      main {
        max-width: 520px;
        background: var(--faserf-surface);
        border: 1px solid var(--faserf-border);
        border-radius: 16px;
        padding: 1.75rem;
      }
      h1 { margin: 0 0 0.5rem; font-size: 1.35rem; color: var(--faserf-accent); }
      p { margin: 0; color: var(--faserf-text-muted); line-height: 1.55; }
    </style>
  </head>
  <body>
    <main role="status">
      <h1>WhatsApp Gateway UI not built</h1>
      <p>Run <code>npm run build</code> inside <code>whatsapp/web</code> to generate <code>dist-ui/</code> assets.</p>
    </main>
  </body>
</html>`;
}

function loadSessionsFromDisk() {
  const sessionsDir = path.join(routesDir, '../../data', 'sessions');
  const dataSessionsDir = path.join(process.env.DATA_DIR || '/data', 'sessions');
  const targetDir = fs.existsSync(dataSessionsDir)
    ? dataSessionsDir
    : fs.existsSync(sessionsDir)
      ? sessionsDir
      : null;
  if (!targetDir) return;
  try {
    for (const sDir of fs.readdirSync(targetDir)) {
      const fullPath = path.join(targetDir, sDir);
      if (fs.statSync(fullPath).isDirectory()) getSession(sDir);
    }
  } catch (err) {
    console.warn('[spa] Could not scan sessions directory:', err?.message || err);
  }
}

export function registerUIRoutes(app) {
  app.get('/login', (_req, res) => {
    setNoStoreHeaders(res);
    if (fs.existsSync(distUiIndex)) return res.sendFile(distUiIndex);
    return res.status(503).send(renderMissingBuildHtml());
  });

  if (fs.existsSync(path.join(distUiDir, 'assets'))) {
    app.use('/assets', express.static(path.join(distUiDir, 'assets'), { maxAge: '7d' }));
  }

  if (fs.existsSync(distUiDir)) {
    app.use(
      express.static(distUiDir, {
        index: false,
        maxAge: '7d',
        setHeaders(res, filePath) {
          const base = '/' + path.basename(filePath);
          if (NO_STORE_FILES.has(base) || /^\/workbox-.*\.js$/.test(base)) {
            setNoStoreHeaders(res);
          }
        },
      })
    );
  }

  app.get('/', uiAuthMiddleware, (req, res) => {
    setNoStoreHeaders(res);
    loadSessionsFromDisk();

    let sessionId = req.query.session_id;
    if (!sessionId) {
      const connectedSession = Array.from(sessions.values()).find((s) => s.isConnected);
      sessionId = connectedSession
        ? connectedSession.id
        : sessions.has('default')
          ? 'default'
          : sessions.size > 0
            ? Array.from(sessions.keys())[0]
            : 'default';
    }
    sessionId = sanitizeSessionId(sessionId);

    try {
      signalInterest(sessionId, connectToWhatsApp);
    } catch (err) {
      console.warn('[spa] signalInterest failed:', err?.message || err);
    }

    if (fs.existsSync(distUiIndex)) return res.sendFile(distUiIndex);
    return res.status(503).send(renderMissingBuildHtml());
  });
}

export function renderDashboard(_sessionId) {
  return renderMissingBuildHtml();
}
