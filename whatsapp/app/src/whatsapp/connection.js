import {
  makeWASocket,
  useMultiFileAuthState,
  Browsers,
  fetchLatestBaileysVersion,
  fetchLatestWaWebVersion,
} from '@whiskeysockets/baileys';
import path from 'path';
import fs from 'fs';
import dns from 'dns';
import { logger, LOG_LEVEL } from '../logger.js';
import { KEEP_ALIVE_INTERVAL, MARK_ONLINE, SYNC_FULL_HISTORY } from '../config.js';
import { getAuthDir, addLog } from '../session.js';
import { setHealthStatus } from '../state.js';
import { bindStore, handleIncomingMessages, registerAllListeners } from './events/index.js';
import { publishMDNS, stopMDNS } from './connection_mdns.js';
import {
  startSocketWatchdog as _startSocketWatchdog,
  stopSocketWatchdog,
} from './connection_watchdog.js';
import { attachConnectionUpdateListener } from './connection_updates.js';

export { publishMDNS, stopMDNS, stopSocketWatchdog };

const resolveDNSHost = async (url) => {
  try {
    const hostname = new URL(url).hostname;
    const res = await dns.promises.lookup(hostname);
    return res.address;
  } catch (e) {
    return null;
  }
};

export async function connectToWhatsApp(sessionId = 'default', sessions, getSession) {
  const session = getSession(sessionId);

  if (session.isConnecting) {
    logger.debug({ sessionId }, 'Already connecting, skipping redundant call');
    return;
  }

  // If already connected and socket is active, don't restart unless explicitly requested
  if (session.isConnected && session.sock && !session.sock.ws?.isClosed) {
    logger.debug({ sessionId }, 'Already connected and active, skipping');
    return;
  }

  // Safely cleanup previous unclosed socket instance to avoid Stream Errored (conflict)
  if (session.sock) {
    try {
      logger.debug({ sessionId }, '🧹 Destroying existing socket before reconnecting...');
      session.sock.ev.removeAllListeners();
      session.sock.end(new Error('Replacing existing socket instance'));
    } catch (e) {
      logger.debug(
        { sessionId, error: e.message },
        'Error closing previous socket before reconnecting'
      );
    }
    session.sock = null;
  }

  session.isConnecting = true;
  session.passkeyDetected = false;
  session.passkeyWaiting = false;
  session.passkeyChallenge = null;
  session.qrGenerated = false;

  // Set a safety timeout to unstick session.isConnecting if Baileys hangs during socket creation
  if (session._connectingTimeout) clearTimeout(session._connectingTimeout);
  session._connectingTimeout = setTimeout(() => {
    if (session.isConnecting && !session.isConnected) {
      logger.warn({ sessionId }, '⏰ Connection attempt timed out, resetting connecting flag.');
      session.isConnecting = false;
    }
  }, 45000);

  const sessionAuthDir = getAuthDir(sessionId);
  const hasCreds = fs.existsSync(path.join(sessionAuthDir, 'creds.json'));

  const now = Date.now();
  const isInterested = sessionId === 'default' || now - session.lastInterestTime < 60000;

  if (!hasCreds && !isInterested) {
    logger.info({ sessionId }, '💤 No credentials and no active interest. Skipping connection.');
    addLog(session, 'Waiting for user to open Dashboard to start pairing...', 'info');
    session.currentQR = null;
    session.isConnecting = false;
    return;
  }

  addLog(session, `Starting connection request for session: ${sessionId}...`, 'info');
  setHealthStatus('starting', `Connecting session: ${sessionId}`);

  let state, saveCreds;
  try {
    const authResult = await useMultiFileAuthState(sessionAuthDir);
    state = authResult.state;
    saveCreds = authResult.saveCreds;
  } catch (err) {
    logger.warn(
      { sessionId, error: err.message },
      '💥 Failed to load auth state (corrupted creds?). Wiping corrupt auth dir to allow clean pairing...'
    );
    try {
      if (fs.existsSync(sessionAuthDir)) {
        fs.rmSync(sessionAuthDir, { recursive: true, force: true });
      }
      const retryResult = await useMultiFileAuthState(sessionAuthDir);
      state = retryResult.state;
      saveCreds = retryResult.saveCreds;
    } catch (retryErr) {
      session.isConnecting = false;
      logger.error(
        { sessionId, error: retryErr.message },
        '💥 Failed to initialize fresh auth state after wiping corrupt dir'
      );
      addLog(
        session,
        `Failed to load auth state: ${retryErr.message} — try resetting credentials.`,
        'error'
      );
      setHealthStatus('faulty', `Failed to load auth state: ${retryErr.message}`);
      return;
    }
  }

  try {
    let versionResult;
    try {
      if (typeof fetchLatestWaWebVersion === 'function') {
        versionResult = await fetchLatestWaWebVersion();
      }
    } catch (waWebErr) {
      logger.debug(
        { error: waWebErr.message },
        'Failed to fetch latest WA Web version, falling back to Baileys version fetch'
      );
    }
    if (!versionResult || !versionResult.version) {
      versionResult = await fetchLatestBaileysVersion().catch((err) => {
        logger.warn(
          { error: err.message },
          '⚠️ Failed to fetch latest WA version, using fallback.'
        );
        return { version: [2, 3000, 1015901307], isLatest: false };
      });
    }
    const { version, isLatest } = versionResult;

    logger.info(
      { version, isLatest, sessionId, sessionAuthDir, hasCreds },
      '📡 Initializing Baileys WASocket...'
    );

    const baileysLogLevel = LOG_LEVEL === 'debug' || LOG_LEVEL === 'trace' ? LOG_LEVEL : 'info';
    session.sock = makeWASocket({
      auth: state,
      version,
      logger: logger.child({ module: `baileys-${sessionId}` }, { level: baileysLogLevel }),
      browser: Browsers.ubuntu('Chrome'),
      syncFullHistory: SYNC_FULL_HISTORY,
      markOnlineOnConnect: MARK_ONLINE,

      keepAliveIntervalMs: KEEP_ALIVE_INTERVAL,
      connectTimeoutMs: 90000,
      defaultQueryTimeoutMs: 90000,
      retryRequestDelayMs: 5000,
      generateHighQualityLinkPreview: true,
      options: {
        resolveDNSHost,
      },
      linkPreviewImageOptions: {
        resolveDNSHost,
      },
      getMessage: async (key) => {
        if (session.messageStore.has(key.id)) {
          const stored = session.messageStore.get(key.id);
          // Baileys >=7.0.2: only return own messages for retry receipts (GHSA-mchp-4q3r-rw7m)
          if (key.fromMe === true && stored?.key && stored.key.fromMe === false) {
            return undefined;
          }
          return stored.message;
        }
        return undefined;
      },
    });

    // Workaround for TypeError in fetchPrivacySettings (Baileys RC.9 bug)
    // This prevents the connection from dropping if the privacy settings fetch fails
    if (session.sock.fetchPrivacySettings) {
      const oldFetchPrivacySettings = session.sock.fetchPrivacySettings;
      session.sock.fetchPrivacySettings = async () => {
        try {
          return await oldFetchPrivacySettings.call(session.sock);
        } catch (e) {
          logger.debug(
            { sessionId, error: e.message },
            '🛡️ Suppressed Baileys privacy settings fetch error'
          );
          return {};
        }
      };
    }
  } catch (err) {
    session.isConnecting = false;
    logger.error({ sessionId, error: err.message }, '💥 Failed to initialize WASocket');
    addLog(session, `Failed to initialize WhatsApp: ${err.message}`, 'error');
    setHealthStatus('faulty', `Failed to initialize WASocket: ${err.message}`);
    return;
  }

  bindStore(session, session.sock.ev);

  // Fallback: Ensure top-level <status> stanzas are always acknowledged (prevents 50-minute stream error #136)
  if (session.sock?.ws) {
    const existingStatusListeners = session.sock.ws.listeners
      ? session.sock.ws.listeners('CB:status')
      : [];
    if (!existingStatusListeners || existingStatusListeners.length === 0) {
      session.sock.ws.on('CB:status', async (node) => {
        try {
          if (session.sock.sendMessageAck) {
            await session.sock.sendMessageAck(node);
          }
        } catch (err) {
          logger.debug({ error: err?.message }, 'Fallback status stanza ack failed');
        }
      });
    }
  }

  session.sock.ev.on('creds.update', async (creds) => {
    logger.debug(
      { sessionId },
      '🔑 Received creds.update from Baileys, saving updated credentials to disk.'
    );
    await saveCreds(creds);
  });

  const sock = session.sock;
  logger.info({ sessionId }, '📡 Attaching connection listeners...');

  attachConnectionUpdateListener(session, sock, sessionId, sessions, getSession, connectToWhatsApp);
  handleIncomingMessages(session);
  registerAllListeners(session);
}

export function startSocketWatchdog(sessions, getSession) {
  return _startSocketWatchdog(sessions, getSession, connectToWhatsApp);
}
