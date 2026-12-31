import fs from 'fs';
import path from 'path';
import http from 'http';
import { logger } from './logger.js';
import { SYSTEM_STATE } from './state.js';
import { DATA_DIR } from './config.js';

export const WEBHOOK_CONFIG_FILE = path.join(DATA_DIR, 'webhook_config.json');
export const WEBHOOK_TIMEOUT_MS = 10000;
export const WEBHOOK_MAX_RETRIES = 2;

export let WEBHOOK_ENABLED = process.env.WEBHOOK_ENABLED === 'true';
export let WEBHOOK_URL = process.env.WEBHOOK_URL || '';
export let WEBHOOK_TOKEN = process.env.WEBHOOK_TOKEN || '';

if (fs.existsSync(WEBHOOK_CONFIG_FILE)) {
  try {
    const config = JSON.parse(fs.readFileSync(WEBHOOK_CONFIG_FILE, 'utf-8'));
    WEBHOOK_ENABLED = config.enabled ?? WEBHOOK_ENABLED;
    WEBHOOK_URL = config.url ?? WEBHOOK_URL;
    WEBHOOK_TOKEN = config.token ?? WEBHOOK_TOKEN;
  } catch {
    /* fall back to env */
  }
}

export function updateWebhookConfig(config) {
  if (config.enabled !== undefined) WEBHOOK_ENABLED = Boolean(config.enabled);
  if (config.url !== undefined) WEBHOOK_URL = config.url;
  if (config.token !== undefined) WEBHOOK_TOKEN = config.token;
}

function isRetryableError(err) {
  const code = err?.code || '';
  return ['ETIMEDOUT', 'ECONNRESET', 'ECONNREFUSED', 'EPIPE', 'EAI_AGAIN'].includes(code);
}

function sendWebhookOnce(url, payload, token, timeoutMs) {
  return new Promise((resolve, reject) => {
    const isHttps = url.protocol === 'https:';
    const importMod = isHttps ? import('https') : Promise.resolve(http);
    importMod
      .then((protocol) => {
        const options = {
          hostname: url.hostname,
          port: url.port,
          path: url.pathname + url.search,
          method: 'POST',
          timeout: timeoutMs,
          headers: {
            'Content-Type': 'application/json',
            'Content-Length': Buffer.byteLength(payload),
            'X-Webhook-Token': token,
          },
        };
        const req = protocol.request(options, (res) => {
          res.resume();
          resolve(res.statusCode || 0);
        });
        req.setTimeout(timeoutMs, () => {
          const err = new Error(`Webhook request timed out after ${timeoutMs}ms`);
          err.code = 'ETIMEDOUT';
          req.destroy(err);
        });
        req.on('error', reject);
        req.write(payload);
        req.end();
      })
      .catch(reject);
  });
}

export async function triggerWebhook(data, opts = {}) {
  const enabled = opts.enabled ?? WEBHOOK_ENABLED;
  const targetUrl = opts.url ?? WEBHOOK_URL;
  const token = opts.token ?? WEBHOOK_TOKEN;
  if (!enabled || !targetUrl) return false;

  const timeoutMs = opts.timeoutMs ?? WEBHOOK_TIMEOUT_MS;
  const maxRetries = opts.maxRetries ?? WEBHOOK_MAX_RETRIES;
  const backoffBaseMs = opts.backoffBaseMs ?? 500;
  const sender = opts.sender ?? sendWebhookOnce;

  let url;
  let payload;
  try {
    url = new URL(targetUrl);
    payload = JSON.stringify(data);
  } catch (e) {
    logger.warn({ error: e.message }, '[Webhook] Invalid webhook configuration');
    return false;
  }

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const statusCode = await sender(url, payload, token, timeoutMs);
      logger.debug({ statusCode, attempt }, '[Webhook] Message forwarded');
      SYSTEM_STATE.last_integration_online = Date.now();
      return true;
    } catch (e) {
      const retry = attempt < maxRetries && isRetryableError(e);
      if (retry) {
        const delayMs = backoffBaseMs * (attempt + 1);
        logger.debug(
          { error: e.message, code: e.code, attempt, delayMs },
          '[Webhook] Retrying forward after transient error'
        );
        await new Promise((r) => setTimeout(r, delayMs));
        continue;
      }
      logger.warn(
        { error: e.message, code: e.code, attempts: attempt + 1 },
        '[Webhook] Failed to forward message'
      );
      return false;
    }
  }
  return false;
}
