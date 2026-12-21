import path from 'path';
import fs from 'fs';
import { logger } from '../logger.js';
import { DATA_DIR } from '../config.js';
import { sessions, getAuthDir, addLog } from './state.js';
import { getSession } from './registry.js';

/**
 * Removes a session and its data completely.
 */
export async function deleteSession(sessionId) {
  const session = sessions.get(sessionId);
  if (session) {
    session.isDestroyed = true;
    session.isConnecting = false;
    session.isConnected = false;

    if (session.sock) {
      try {
        session.sock.ev.removeAllListeners();
        session.sock.end(new Error('Session deleted'));
      } catch (e) {
        logger.debug({ sessionId, error: e.message }, 'Error closing socket during delete');
      }
      session.sock = null;
    }

    if (session.haMonitorInterval) clearInterval(session.haMonitorInterval);
    if (session._saveInterval) clearInterval(session._saveInterval);
    if (session._connectingTimeout) clearTimeout(session._connectingTimeout);
    if (session._restoreTimer) clearTimeout(session._restoreTimer);
    if (session._disconnectTimer) clearTimeout(session._disconnectTimer);
  }

  sessions.delete(sessionId);

  const authDir = getAuthDir(sessionId);
  if (sessionId !== 'default') {
    try {
      if (fs.existsSync(authDir)) {
        logger.info({ sessionId, authDir }, '🗑️ Deleting session directory...');
        fs.rmSync(authDir, { recursive: true, force: true });
        return true;
      }
    } catch (e) {
      logger.error({ sessionId, error: e.message }, 'Failed to delete session directory');
    }
  }
  return false;
}

/**
 * Purges all disconnected/stale sessions from memory and disk.
 */
export async function purgeDisconnectedSessions() {
  let purgedCount = 0;
  const now = Date.now();
  const FIVE_MINUTES = 5 * 60 * 1000;

  for (const [id, session] of sessions.entries()) {
    // Multi-Account Protection: Never purge a session that is connected, has an active QR code,
    // is in progress of connecting, or had user interest/pairing activity in the last 5 minutes.
    const isActiveOrPairing =
      session.isConnected ||
      session.currentQR ||
      session.isConnecting ||
      (session.lastInterestTime && now - session.lastInterestTime < FIVE_MINUTES);

    if (isActiveOrPairing) {
      continue;
    }

    logger.info({ sessionId: id }, '🧹 Purging inactive disconnected session');
    await deleteSession(id);
    purgedCount++;
  }

  const sessionsDir = path.join(DATA_DIR, 'sessions');
  if (fs.existsSync(sessionsDir)) {
    try {
      const sessionDirs = fs
        .readdirSync(sessionsDir)
        .filter((d) => fs.statSync(path.join(sessionsDir, d)).isDirectory());
      for (const sDir of sessionDirs) {
        if (!sessions.has(sDir)) {
          const fullPath = path.join(sessionsDir, sDir);
          fs.rmSync(fullPath, { recursive: true, force: true });
          purgedCount++;
        }
      }
    } catch (e) {
      logger.error({ error: e.message }, 'Failed to scan/delete orphan session directories');
    }
  }
  return purgedCount;
}

/**
 * Signals that someone is actively watching/configuring this session.
 */
export function signalInterest(sessionId, connectFn) {
  const session = getSession(sessionId);
  session.lastInterestTime = Date.now(); // Needed by connectToWhatsApp to know the user is watching

  // Socket is considered missing/dead if:
  // - there is no sock object at all, OR
  // - there is a sock, but session has no active QR code and is neither connected nor connecting
  const socketMissing =
    !session.sock || (!session.isConnected && !session.isConnecting && !session.currentQR);
  logger.debug(
    {
      sessionId,
      isConnected: session.isConnected,
      isConnecting: session.isConnecting,
      hasSock: !!session.sock,
      socketMissing,
    },
    '🎯 signalInterest evaluated'
  );

  if (!session.isConnected && socketMissing) {
    logger.info({ sessionId }, '🎯 Interest signaled - starting connection...');
    addLog(session, 'Interest signaled - initiating connection...', 'info');
    const fn =
      typeof connectFn === 'function'
        ? connectFn
        : async (sId, sessMap, getSess) => {
            const { connectToWhatsApp } = await import('../whatsapp/connection.js');
            return connectToWhatsApp(sId, sessMap, getSess);
          };
    fn(sessionId, sessions, getSession).catch((err) => {
      logger.error({ error: err.message, sessionId }, 'Failed to start WhatsApp connection');
      addLog(session, `Failed to start connection: ${err.message}`, 'error');
    });
  }
}

/**
 * Background task to clean up stale sessions.
 */
export function startSessionCleanupTask(deleteSessionFn) {
  const CLEANUP_INTERVAL = 24 * 60 * 60 * 1000; // 24 hours
  const STALE_THRESHOLD = 30 * 24 * 60 * 60 * 1000; // 30 days

  const timer = setInterval(async () => {
    logger.info('🧹 Running session cleanup task...');
    const now = Date.now();

    for (const [id, session] of sessions.entries()) {
      if (id === 'default') continue;
      if (session.isConnected) continue;

      const lastActivity = Math.max(
        session.lastInterestTime,
        session.stats.last_received_time || 0
      );
      if (now - lastActivity > STALE_THRESHOLD) {
        logger.info({ sessionId: id }, '🧹 Removing stale in-memory session');
        if (typeof deleteSessionFn === 'function') {
          await deleteSessionFn(id);
        } else {
          sessions.delete(id);
        }
      }
    }

    const sessionsDir = path.join(DATA_DIR, 'sessions');
    if (fs.existsSync(sessionsDir)) {
      const sessionDirs = fs
        .readdirSync(sessionsDir)
        .filter((d) => fs.statSync(path.join(sessionsDir, d)).isDirectory());
      for (const sDir of sessionDirs) {
        if (sessions.has(sDir)) continue;

        const fullPath = path.join(sessionsDir, sDir);
        const stats = fs.statSync(fullPath);
        if (now - stats.mtimeMs > STALE_THRESHOLD) {
          logger.info({ sessionId: sDir }, '🧹 Removing stale session directory from disk');
          fs.rmSync(fullPath, { recursive: true, force: true });
        }
      }
    }

    // Media directory cleanup (files older than MEDIA_RETENTION_DAYS)
    const { MEDIA_DIR, MEDIA_RETENTION_DAYS } = await import('../config.js');
    if (MEDIA_RETENTION_DAYS > 0 && fs.existsSync(MEDIA_DIR)) {
      const maxAgeMs = MEDIA_RETENTION_DAYS * 24 * 60 * 60 * 1000;
      try {
        const files = fs.readdirSync(MEDIA_DIR);
        let removedCount = 0;
        for (const file of files) {
          const filePath = path.join(MEDIA_DIR, file);
          try {
            const fileStats = fs.statSync(filePath);
            if (fileStats.isFile() && now - fileStats.mtimeMs > maxAgeMs) {
              fs.unlinkSync(filePath);
              removedCount += 1;
            }
          } catch (e) {
            /* ignore individual file errors */
          }
        }
        if (removedCount > 0) {
          logger.info(
            { removedCount, retentionDays: MEDIA_RETENTION_DAYS },
            '🧹 Cleaned up old media files'
          );
        }
      } catch (err) {
        logger.warn({ error: err.message }, '⚠️ Media cleanup failed');
      }
    }
  }, CLEANUP_INTERVAL);
  if (timer.unref) timer.unref();
}
