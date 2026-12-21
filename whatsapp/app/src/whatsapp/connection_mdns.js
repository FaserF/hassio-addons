import path from 'path';
import fs from 'fs';
import { logger } from '../logger.js';
import { PORT, API_TOKEN } from '../config.js';
import { getAuthDir } from '../session.js';
import { SYSTEM_STATE } from '../state.js';
import { isHANetwork } from '../ha.js';

/**
 * mDNS / Bonjour advertisement - Conditional for security
 */
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
let mdnsInstance = null;
let currentMdnsService = null;

const DISCOVERY_STATE = {
  lastShowSecret: null,
  lastShouldBroadcast: null,
};

function getDiscoveryStatus(sessions) {
  const anyConnected = Array.from(sessions.values()).some((s) => s.isConnected);
  const now = Date.now();
  const integrationActive = now - (SYSTEM_STATE.last_integration_online || 0) < 120000;

  const anyHasCreds = Array.from(sessions.keys()).some((id) =>
    fs.existsSync(path.join(getAuthDir(id), 'creds.json'))
  );

  // 1. Should we broadcast at all?
  // Stop broadcasting if already fully set up (has credentials), or if both sides are active.
  // This prevents spurious "Discovered WhatsApp Integration" popups in HA after restarts.
  const shouldBroadcast = !anyHasCreds && !(anyConnected && integrationActive);

  // 2. Should we include the secret?
  // Security: Only even consider it on trusted networks.
  let showSecret = isHANetwork();

  // Hide secret if ALREADY set up (connected or has creds)
  if (anyConnected) showSecret = false;
  if (anyHasCreds) showSecret = false;

  // Hide secret if integration is already talking to us
  if (integrationActive) showSecret = false;

  return { shouldBroadcast, showSecret };
}

export async function publishMDNS(name, sessions, attempt = 0) {
  try {
    const { Bonjour } = await import('bonjour-service');
    if (!mdnsInstance) mdnsInstance = new Bonjour();

    const { shouldBroadcast, showSecret } = getDiscoveryStatus(sessions);
    DISCOVERY_STATE.lastShouldBroadcast = shouldBroadcast;
    DISCOVERY_STATE.lastShowSecret = showSecret;

    if (currentMdnsService) {
      currentMdnsService.stop();
      currentMdnsService = null;
    }

    if (!shouldBroadcast) {
      logger.info('🤫 Stealth Mode: Discovery stopped (Setup complete & active)');
      return;
    }

    const serviceName = attempt === 0 ? name : `${name} ${attempt}`;

    const txt = {
      version: '1.0.0',
      api_path: '/',
      auth_type: 'token',
      system_id: SYSTEM_STATE.system_id,
    };

    if (showSecret) {
      txt.api_key = API_TOKEN;
      logger.info('🔑 Including API Key in mDNS discovery (Initial Setup Mode)');
    }

    currentMdnsService = mdnsInstance.publish({
      name: serviceName,
      type: 'ha-whatsapp',
      protocol: 'tcp',
      port: PORT,
      txt,
    });

    if (currentMdnsService._server?.unref) currentMdnsService._server.unref();
    if (mdnsInstance._server?.unref) mdnsInstance._server.unref();

    currentMdnsService.on('error', async (err) => {
      if (err.message.includes('already in use') && attempt < 10) {
        logger.warn({ serviceName }, 'mDNS name in use, retrying...');
        currentMdnsService.stop();
        await delay(1000);
        publishMDNS(name, sessions, attempt + 1);
      } else {
        logger.error({ serviceName, error: err.message }, 'mDNS advertisement error');
      }
    });

    currentMdnsService.on('up', () => {
      logger.info(
        { serviceName, port: PORT, secretManifested: showSecret },
        '📢 Publishing mDNS service'
      );
    });

    // Re-evaluate every 30 seconds
    if (attempt === 0) {
      const intervalId = setInterval(() => {
        const current = getDiscoveryStatus(sessions);
        const needsUpdate =
          current.shouldBroadcast !== DISCOVERY_STATE.lastShouldBroadcast ||
          current.showSecret !== DISCOVERY_STATE.lastShowSecret;

        if (needsUpdate) {
          logger.info('🔄 Updating mDNS discovery based on state change');
          publishMDNS(name, sessions, 0);
        }
      }, 30000);
      if (intervalId.unref) intervalId.unref();
    }
  } catch (e) {
    logger.warn({ error: e.message }, 'mDNS advertisement failed to initialize');
  }
}

export async function stopMDNS() {
  if (currentMdnsService) {
    logger.info('🛑 Stopping mDNS advertisement...');
    currentMdnsService.stop();
    currentMdnsService = null;
  }
  if (mdnsInstance) {
    mdnsInstance.destroy();
    mdnsInstance = null;
  }
}
