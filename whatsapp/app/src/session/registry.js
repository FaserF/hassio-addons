import { LRUCache } from 'lru-cache';
import { delay } from '@whiskeysockets/baileys';
import { logger } from '../logger.js';
import { BAILEYS_VERSION, BAILEYS_CHANNEL, MESSAGE_SEND_INTERVAL } from '../config.js';
import { sessions, sanitizeSessionId } from './state.js';
import {
  loadStats,
  loadMessageStore,
  loadContactCache,
  loadChatCache,
  saveStats,
  saveMessageStore,
  saveContactCache,
  saveChatCache,
} from './persistence.js';

/**
 * Retrieves or creates a session object.
 */
export function getSession(rawSessionId) {
  const sessionId = sanitizeSessionId(rawSessionId);
  if (!sessions.has(sessionId)) {
    sessions.set(sessionId, {
      id: sessionId,
      sock: null,
      currentQR: null,
      get qr() {
        return this.currentQR;
      },
      set qr(val) {
        this.currentQR = val;
      },
      isConnected: false,
      disconnectReason: null,
      reconnectAttempts: 0,
      firstFailureTime: null,
      eventQueue: [],
      connectionLogs: [],
      recentSent: [],
      recentReceived: [],
      recentFailures: [],
      messageStore: new LRUCache({ max: 5000, ttl: 1000 * 60 * 60 * 24 * 7 }), // 5000 messages or 7 days
      processedMessageIds: new LRUCache({ max: 5000, ttl: 1000 * 60 * 15 }), // 15 minutes deduplication window
      chatCache: new Map(),
      groupCache: new Map(),
      contactCache: new Map(),
      initialChatsReceived: false,
      statusRateLimit: new Map(), // sender -> lastStatusTime
      unauthorizedWarned: new Set(), // sender IDs
      lastGroupFetch: 0,
      groupFetchCooldownUntil: 0,
      sendQueue: Promise.resolve(),
      lastInterestTime: 0, // Track when someone last looked at this session
      passkeyDetected: false, // True when WhatsApp enforces a passkey during device linking
      passkeyWaiting: false, // True while waiting for phone approval during passkey ceremony
      passkeyChallenge: null, // Raw challenge data from WhatsApp (if available)
      qrGenerated: false,
      stats: {
        sent: 0,
        received: 0,
        failed: 0,
        lifetime_sent: 0,
        lifetime_received: 0,
        lifetime_failed: 0,
        lifetime_reconnects: 0,
        first_install_time: null,
        last_sent_message: 'None',
        last_sent_target: 'None',
        last_received_message: 'None',
        last_received_sender: 'None',
        last_failed_message: 'None',
        last_failed_target: 'None',
        last_error_reason: 'None',
        last_sent_time: null,
        last_received_time: null,
        last_failed_time: null,
        totalReconnects: 0,
        last_disconnect_time: null,
        last_disconnect_reason: null,
        start_time: Date.now(),
        my_number: 'Unknown',
        version: BAILEYS_VERSION,
        baileys_channel: BAILEYS_CHANNEL,
      },
    });
    loadStats(sessions.get(sessionId));
    loadMessageStore(sessions.get(sessionId));
    loadContactCache(sessions.get(sessionId));
    loadChatCache(sessions.get(sessionId));
    // Start periodic save for this session
    const saveInterval = setInterval(
      () => {
        const s = sessions.get(sessionId);
        if (!s) {
          clearInterval(saveInterval);
          return;
        }
        saveStats(s);
        saveMessageStore(s);
        saveContactCache(s);
        saveChatCache(s);
      },
      5 * 60 * 1000
    ); // Every 5 minutes
    if (saveInterval.unref) saveInterval.unref();
    sessions.get(sessionId)._saveInterval = saveInterval;
  }
  return sessions.get(sessionId);
}

/**
 * Enqueues a task (like sending a message) to be executed sequentially with rate limiting.
 * Ensures the queue continues even if a single task fails.
 */
export async function enqueue(session, task) {
  if (!session.sendQueue) {
    session.sendQueue = Promise.resolve();
  }
  const taskPromise = session.sendQueue.then(async () => {
    try {
      const res = await task();
      return res;
    } catch (e) {
      if (e.message?.includes('rate-overlimit')) {
        logger.warn(
          { sessionId: session.id },
          '🚀 Rate limit hit during enqueued task, waiting 5s before next attempt...'
        );
        await delay(5000);
      }
      throw e;
    } finally {
      if (MESSAGE_SEND_INTERVAL > 0) await delay(MESSAGE_SEND_INTERVAL);
    }
  });

  // Ensure the next task always starts even if this one failed
  session.sendQueue = taskPromise.catch(() => {});

  return taskPromise;
}

/**
 * Helper to get session from request query, body or headers.
 */
export function getReqSession(req) {
  const sessionId = sanitizeSessionId(
    req.query.session_id || req.body?.session_id || req.headers['x-session-id'] || 'default'
  );
  return getSession(sessionId);
}
