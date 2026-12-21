import http from 'http';
import https from 'https';
import {
  loadModerationStore,
  saveModerationStore,
  getGroupModerationConfig,
  setGroupModerationConfig,
} from '../../../whatsapp/moderation/store.js';
import { registry } from '../../../whatsapp/moderation/commands.js';
import { validateSafeHttpUrl } from '../../../utils/security.js';
import { sessions } from '../../../session.js';
import { logger } from '../../../logger.js';
import { getHAApiKeys } from '../../../ha.js';
import { getTranslationDiagnostics } from '../../../utils/gatewayTranslator.js';
import { getSTTDiagnostics } from '../../../whatsapp/sttHandler.js';

function safeProbeAegisEndpoint(validated, endpointPath, headers, timeoutMs = 7000) {
  return new Promise((resolve, reject) => {
    const isHttps = validated.protocol === 'https:';
    const client = isHttps ? https : http;
    const reqPath = `${validated.basePath}${endpointPath}`;

    const req = client.request(
      {
        protocol: validated.protocol,
        hostname: validated.hostname,
        port: validated.port,
        path: reqPath,
        method: 'GET',
        headers,
        timeout: timeoutMs,
      },
      (res) => {
        let body = '';
        res.setEncoding('utf8');
        res.on('data', (chunk) => {
          body += chunk;
        });
        res.on('end', () => {
          let json = {};
          try {
            json = JSON.parse(body);
          } catch {
            json = {};
          }
          resolve({
            ok: res.statusCode >= 200 && res.statusCode < 300,
            status: res.statusCode || 500,
            statusText: res.statusMessage || '',
            json: async () => json,
          });
        });
      }
    );

    req.on('timeout', () => {
      req.destroy();
      reject(new Error('Connection timed out'));
    });

    req.on('error', (err) => {
      reject(err);
    });

    req.end();
  });
}

// GET /api/moderation/diagnostics — Real-time health, active providers & reasons for STT & Translation
export function handleDiagnostics(req, res) {
  try {
    const store = loadModerationStore();
    const groupId = req.query.group_id;
    const groupConfig = groupId ? getGroupModerationConfig(groupId) : null;
    const translationDiag = getTranslationDiagnostics(groupConfig, store);
    const sttDiag = getSTTDiagnostics(groupConfig, store);
    res.json({
      success: true,
      data: {
        translation: translationDiag,
        stt: sttDiag,
      },
    });
  } catch (err) {
    logger.error({ error: err.message }, 'Failed to generate moderation diagnostics');
    res.status(500).json({ success: false, error: err.message });
  }
}

// POST /api/moderation/test-aegisbot — Test AegisBot server connectivity, authentication & health
export async function handleTestAegisbot(req, res) {
  try {
    const { url, token } = req.body || {};
    if (!url || typeof url !== 'string' || !url.trim()) {
      return res.json({ success: false, error: 'AegisBot Server URL is required.' });
    }

    const validated = validateSafeHttpUrl(url);
    if (!validated) {
      return res.json({
        success: false,
        error: 'Invalid, insecure, or blocked AegisBot Server URL.',
      });
    }

    const cleanUrl = validated.cleanUrl;
    const startTime = Date.now();
    const headers = { 'User-Agent': 'AegisBot-WhatsApp-Gateway/1.0' };
    if (token && typeof token === 'string' && token.trim()) {
      headers['Authorization'] = `Bearer ${token.trim()}`;
    }

    let response;
    try {
      response = await safeProbeAegisEndpoint(validated, '/api/v1/health', headers, 7000);
    } catch (_err) {
      // Fallback check to /api/v1/ai/stt/config
      try {
        response = await safeProbeAegisEndpoint(
          validated,
          '/api/v1/ai/stt/config',
          headers,
          7000
        );
      } catch (subErr) {
        return res.json({
          success: false,
          latency: Date.now() - startTime,
          error: `Connection refused: ${subErr.message}`,
        });
      }
    }

    const latency = Date.now() - startTime;

    if (!response.ok) {
      if (response.status === 401 || response.status === 403) {
        return res.json({
          success: false,
          latency,
          error: `Authentication failed (HTTP ${response.status}): Invalid API Key / Token.`,
        });
      }
      return res.json({
        success: false,
        latency,
        error: `Server responded with HTTP ${response.status} (${response.statusText}).`,
      });
    }

    const data = await response.json().catch(() => ({}));
    return res.json({
      success: true,
      latency,
      server: cleanUrl,
      version: data.version || data.software_version || 'AegisBot Active',
      engine: data.active_engine || data.model_size || 'STT/Translation Active',
      status: data.status || 'OK',
    });
  } catch (err) {
    logger.debug({ error: err.message }, 'AegisBot connection test failed');
    return res.json({
      success: false,
      error: `Could not connect to AegisBot Server: ${err.message}`,
    });
  }
}

// GET /api/moderation/commands — Dynamically list all registered built-in commands
export function handleListCommands(req, res) {
  const list = [];
  const seen = new Set();
  for (const [cmd, details] of Object.entries(registry.commands)) {
    if (seen.has(details)) continue;
    seen.add(details);
    list.push({
      cmd,
      adminOnly: details.adminOnly,
      help: details.help,
      aliases: details.aliases || [],
    });
  }
  res.json({ success: true, data: list });
}

// GET /api/moderation/export & GET /api/moderation/export/:groupId — Download structured chat & security archive ZIP
export async function handleExportArchive(req, res) {
  try {
    const groupId = req.params.groupId || req.query.group_id;
    if (!groupId) {
      return res
        .status(400)
        .json({ success: false, error: 'Missing required parameter: group_id' });
    }
    const timeframe = req.query.timeframe || '24h';
    const types = req.query.types || 'all';

    let session = sessions.get('default');
    if (!session || !session.isConnected) {
      for (const s of sessions.values()) {
        if (s.isConnected) {
          session = s;
          break;
        }
      }
    }
    if (!session) {
      return res.status(503).json({ success: false, error: 'No active WhatsApp session found' });
    }

    const { generateChatExport } = await import('../../../whatsapp/export.js');
    const { buffer, filename } = await generateChatExport(session, groupId, timeframe, types);

    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.setHeader('Content-Length', buffer.length);
    res.send(buffer);
  } catch (err) {
    logger.error({ error: err.message }, 'Failed to export moderation archive via Web UI');
    res.status(500).json({ success: false, error: err.message });
  }
}

// GET /api/moderation/config
export function handleGetConfig(req, res) {
  const store = loadModerationStore();
  const haKeys = getHAApiKeys();
  res.json({
    success: true,
    data: {
      ...store,
      ha_gemini_detected: Boolean(haKeys.gemini?.key),
      ha_gemini_source: haKeys.gemini?.sourceLabel || null,
      ha_openai_detected: Boolean(haKeys.openai?.key),
      ha_openai_source: haKeys.openai?.sourceLabel || null,
    },
  });
}

// POST /api/moderation/config
export function handleUpdateConfig(req, res) {
  const store = loadModerationStore();
  const {
    global_enabled,
    gemini_api_key,
    global_rules,
    missed_messages,
    federations,
    filter_subscriptions,
    group_id,
    group_config,
  } = req.body || {};

  if (global_enabled !== undefined) {
    store.global_enabled = Boolean(global_enabled);
  }
  if (gemini_api_key !== undefined) {
    store.gemini_api_key = String(gemini_api_key).trim();
  }
  if (global_rules !== undefined) {
    store.global_rules = String(global_rules);
  }
  if (missed_messages && typeof missed_messages === 'object') {
    store.missed_messages = {
      ...store.missed_messages,
      ...missed_messages,
    };
  }
  if (Array.isArray(federations)) {
    store.federations = federations;
  }
  if (Array.isArray(filter_subscriptions)) {
    store.filter_subscriptions = filter_subscriptions;
  }
  if (group_id && group_config) {
    setGroupModerationConfig(group_id, group_config);
  } else {
    saveModerationStore(store);
  }

  for (const s of sessions.values()) {
    if (s.eventQueue) {
      s.eventQueue.push({ type: 'config_updated', feature: 'moderation' });
    }
  }

  res.json({ success: true, data: loadModerationStore() });
}
