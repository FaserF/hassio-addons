/**
 * Interactive Ingress Web UI previews for web-enabled Home Assistant add-ons.
 * Dispatches synthetic /api/demo/* calls so faserf-demo-runtime.js tracks sandbox interactions.
 */

import { escapeHtml } from './configurator.js';

const PRESET_CONFIG = {
  whatsapp: {
    title: 'WhatsApp Gateway — Baileys Session Sandbox',
    kpis: [
      ['Connected', 'Session State'],
      ['124 ms', 'Send Latency'],
      ['38', 'Groups Synced'],
      ['Webhook OFF', 'Inbound Mode'],
    ],
    actionLabel: 'Send Synthetic Test Ping',
    actionEndpoint: '/api/demo/whatsapp/send-test',
    logLine:
      'POST /api/demo/whatsapp/send-test -> { status: "queued", recipient: "demo-group", id: "msg_019f" }',
    lines: [
      '[info] Baileys socket ready (device: HA-Sandbox)',
      '[info] Autoresponder rules loaded: 3 active',
      '[info] Rate limit cooldown: 1000 ms interval',
    ],
  },
  'media-hub': {
    title: 'Smart Home Launcher Hub — Media & Cast Preview',
    kpis: [
      ['Online', 'Hub Status'],
      ['2 Players', 'Connected Devices'],
      ['Jellyfin', 'Active Source'],
      ['480', 'Indexed Titles'],
    ],
    actionLabel: 'Cycle Now Playing Track',
    actionEndpoint: '/api/demo/media-hub/next-track',
    logLine:
      'POST /api/demo/media-hub/next-track -> { title: "Demo Synthwave Mix", device: "Living Room TV" }',
    lines: [
      '[info] Casting bridge ready (synthetic LAN room)',
      '[info] HA MQTT telemetry synced cleanly',
      '[info] Theme tokens: OKLCH cyan glassmorphism',
    ],
  },
  terminal: {
    title: 'Agent CLI / Web IDE — Sandbox Terminal Preview',
    kpis: [
      ['Ready', 'Worker State'],
      ['nice 10', 'CPU Priority'],
      ['/workspace', 'Active Root'],
      ['0 Errors', 'Health Check'],
    ],
    actionLabel: 'Run Sample Diagnostic',
    actionEndpoint: '/api/demo/agent/diagnose',
    logLine: '$ agy doctor --synthetic -> OK (node v24, git clean, mcp sandbox ready)',
    lines: [
      '$ pwd',
      '/workspace/demo-project',
      '$ status --compact',
      'Agent idle · waiting for prompt',
    ],
  },
  aegisbot: {
    title: 'AegisBot — Moderation & Anti-Spam Cockpit',
    kpis: [
      ['Active', 'Shield Mode'],
      ['98.4%', 'Clean Traffic'],
      ['14', 'Rules Loaded'],
      ['PG18 Ready', 'Vector Index'],
    ],
    actionLabel: 'Simulate Spam Check',
    actionEndpoint: '/api/demo/aegisbot/check',
    logLine: 'POST /api/demo/aegisbot/check -> { action: "allow", score: 0.04, rule: "baseline" }',
    lines: [
      '[info] Moderation pipeline initialized (synthetic dataset)',
      '[info] Anti-raid cooldown: 60s window',
      '[info] RAG FAQ knowledge index warmed',
    ],
  },
  shielddns: {
    title: 'ShieldDNS — DoT / DoH Filter Control',
    kpis: [
      ['14,820', 'Queries (24h)'],
      ['18.3%', 'Blocked Rate'],
      ['DoT :853', 'Android DNS'],
      ['DoH :443', 'Browser DNS'],
    ],
    actionLabel: 'Toggle Pause (5 min)',
    actionEndpoint: '/api/demo/shielddns/toggle-pause',
    logLine: 'POST /api/demo/shielddns/toggle-pause -> { filtering: "toggled", ttlSeconds: 300 }',
    lines: [
      '[query] example.org -> NOERROR (cached, 1.2 ms)',
      '[block] tracker.example.invalid -> NXDOMAIN',
      '[info] SQLite query ring buffer healthy',
    ],
  },
  webserver: {
    title: 'Webserver Ingress — Virtual Hosts & Runtime',
    kpis: [
      ['200 OK', 'HTTP Status'],
      ['PHP 8.5', 'Runtime'],
      ['TLS Ready', 'SSL Mode'],
      ['MariaDB', 'Client Ready'],
    ],
    actionLabel: 'Run Config Syntax Check',
    actionEndpoint: '/api/demo/webserver/check',
    logLine: 'GET /api/demo/webserver/check -> Syntax OK (0 warnings)',
    lines: [
      '[info] Document root mounted at /share/htdocs',
      '[info] Ingress reverse-proxy headers active',
      '[info] Compression: brotli / gzip enabled',
    ],
  },
  wiki: {
    title: 'Publishing Platform — Live Page Preview',
    kpis: [
      ['Published', 'Site Status'],
      ['42', 'Pages'],
      ['SQLite/PG', 'Storage'],
      ['EN / DE', 'Locales'],
    ],
    actionLabel: 'Rebuild Search Index',
    actionEndpoint: '/api/demo/wiki/reindex',
    logLine: 'POST /api/demo/wiki/reindex -> { pagesIndexed: 42, durationMs: 84 }',
    lines: [
      '[info] Editor preview loaded with sample Markdown',
      '[info] Revision snapshots enabled',
      '[info] Asset pipeline healthy',
    ],
  },
  dbf: {
    title: 'DBF — Public Transit Departure Board (Sample Hub)',
    kpis: [
      ['München Hbf', 'Sample Station'],
      ['On Time', 'ICE 582'],
      ['+3 min', 'S1 Flughafen'],
      ['Pl. 14', 'RE 4012'],
    ],
    actionLabel: 'Refresh Departures',
    actionEndpoint: '/api/demo/dbf/departures',
    logLine: 'GET /api/demo/dbf/departures?station=8000261 -> 3 synthetic services updated',
    lines: [
      '14:12  ICE 582  Berlin Hbf         Pl. 14  On time',
      '14:16  S1       Flughafen München  Pl. 1   +3 min',
      '14:21  RE 4012  Nürnberg Hbf       Pl. 22  On time',
    ],
  },
  bentopdf: {
    title: 'BentoPDF — Local Privacy-First PDF Toolkit',
    kpis: [
      ['Offline', 'Processing'],
      ['Merge', 'Ready'],
      ['Split', 'Ready'],
      ['OCR', 'Sandbox'],
    ],
    actionLabel: 'Simulate PDF Merge',
    actionEndpoint: '/api/demo/bentopdf/merge',
    logLine: 'POST /api/demo/bentopdf/merge -> { files: 2, outputPages: 12, localOnly: true }',
    lines: [
      '[info] Zero external uploads — processed in container',
      '[info] Temporary scratch directory auto-cleaned',
      '[info] Ready for PDF/A & compression tasks',
    ],
  },
  shieldfile: {
    title: 'ShieldFile — SFTP over HTTPS Browser',
    kpis: [
      ['Encrypted', 'Transport'],
      ['/share', 'Root Mount'],
      ['Read/Write', 'Mode'],
      ['0 Alerts', 'Audit Log'],
    ],
    actionLabel: 'List Sample Folder',
    actionEndpoint: '/api/demo/shieldfile/list',
    logLine: 'GET /api/demo/shieldfile/list?path=/share -> 4 synthetic entries',
    lines: [
      'drwxr-xr-x  backups/',
      'drwxr-xr-x  configs/',
      '-rw-r--r--  readme.txt (2.4 KB)',
      '-rw-r--r--  sample-export.json (14.1 KB)',
    ],
  },
  generic: {
    title: 'Home Assistant Ingress Preview',
    kpis: [
      ['Healthy', 'Container'],
      ['Ingress', 'Auth Mode'],
      ['Multi-Arch', 'Runtime'],
      ['Live', 'Sandbox'],
    ],
    actionLabel: 'Ping Add-on Health Endpoint',
    actionEndpoint: '/api/demo/addon/health',
    logLine: 'GET /api/demo/addon/health -> { status: "ok", sandbox: true }',
    lines: [
      '[info] Embedded inside Home Assistant sidebar via Ingress',
      '[info] Synthetic preview — no backend instance required',
    ],
  },
};

export function renderIngressPreview(container, addon, lang, onNotify) {
  if (!addon.ingress && addon.previewPreset !== 'terminal') {
    container.innerHTML = `<div class="empty-state"><strong>${lang === 'de' ? 'Headless / CLI Add-on' : 'Headless / Service Add-on'}</strong><p>${lang === 'de' ? 'Dieses Add-on nutzt keinen Ingress-Webserver. Konfiguriere es im YAML-Tab.' : 'This add-on runs as a background service without a Home Assistant Ingress web UI. Use the Options tab to generate config.yaml values.'}</p></div>`;
    return;
  }

  const preset = PRESET_CONFIG[addon.previewPreset] || PRESET_CONFIG.generic;
  const route = `http://homeassistant.local:8123/api/hassio_ingress/${encodeURIComponent(addon.slug)}/`;
  const kpiHtml = preset.kpis
    .map(
      ([v, l]) =>
        `<div class="kpi"><strong>${escapeHtml(v)}</strong><span>${escapeHtml(l)}</span></div>`
    )
    .join('');

  container.innerHTML = `<div class="ingress-frame">
    <div class="ingress-chrome">
      <span>${escapeHtml(route)}</span>
      <span class="badge badge-accent">${addon.ingress ? `Ingress${addon.ingressPort ? ` :${addon.ingressPort}` : ''}` : 'CLI Preview'}</span>
    </div>
    <div class="ingress-body">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:0.75rem;flex-wrap:wrap;">
        <strong style="font-size:0.96rem;">${escapeHtml(preset.title)}</strong>
        <button type="button" class="btn btn-primary btn-sm" id="ing-action-btn">${escapeHtml(preset.actionLabel)}</button>
      </div>
      <div class="kpi-grid">${kpiHtml}</div>
      <div class="sim-log" id="ing-sim-log">${preset.lines.map((l) => `<div>${escapeHtml(l)}</div>`).join('')}</div>
      <p style="margin:0;font-size:0.76rem;color:var(--text-muted);">${lang === 'de' ? 'Interaktive Client-Vorschau mit synthetischen Demo-Daten (keine echten Token oder Geräte).' : 'Interactive browser sandbox powered by synthetic demo fixtures — zero real tokens or live instances required.'}</p>
    </div>
  </div>`;

  let counter = 0;
  container.querySelector('#ing-action-btn').addEventListener('click', async () => {
    counter += 1;
    const logEl = container.querySelector('#ing-sim-log');
    try {
      await fetch(
        `${preset.actionEndpoint}?addon=${encodeURIComponent(addon.slug)}&seq=${counter}`,
        {
          method: 'GET',
          headers: { 'X-Demo-Addon': addon.slug },
        }
      ).catch(() => null);
    } catch {
      // Static hosting without runtime fallback is safe.
    }
    const line = document.createElement('div');
    line.textContent = `[#${counter}] ${preset.logLine}`;
    logEl.appendChild(line);
    logEl.scrollTop = logEl.scrollHeight;
    onNotify?.(lang === 'de' ? 'Sandbox-Aktion ausgeführt' : 'Sandbox action simulated');
  });
}
