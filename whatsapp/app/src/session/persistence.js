import path from 'path';
import fs from 'fs';
import { BufferJSON } from '@whiskeysockets/baileys';
import { logger } from '../logger.js';
import { BAILEYS_VERSION, BAILEYS_CHANNEL } from '../config.js';
import { getAuthDir } from './state.js';

/**
 * Persists the message store to disk.
 */
export function saveMessageStore(session) {
  if (!session || !session.messageStore) return;
  const file = path.join(getAuthDir(session.id), 'message_store.json');
  try {
    const data = session.messageStore.dump();
    fs.writeFileSync(file, JSON.stringify(data, BufferJSON.replacer));
    logger.debug({ sessionId: session.id }, '💾 Message store saved to disk');
  } catch (e) {
    logger.error({ sessionId: session.id, error: e.message }, '❌ Failed to save message store');
  }
}

/**
 * Loads the message store from disk.
 */
export function loadMessageStore(session) {
  const file = path.join(getAuthDir(session.id), 'message_store.json');
  if (fs.existsSync(file)) {
    try {
      const data = JSON.parse(fs.readFileSync(file, 'utf-8'), BufferJSON.reviver);
      session.messageStore.load(data);
      logger.info(
        { sessionId: session.id, entries: data.length },
        '📂 Message store loaded from disk'
      );
    } catch (e) {
      logger.error({ sessionId: session.id, error: e.message }, '❌ Failed to load message store');
    }
  }
}

/**
 * Persists the contact cache to disk.
 */
export function saveContactCache(session) {
  if (!session || !session.contactCache) return;
  const file = path.join(getAuthDir(session.id), 'contact_cache.json');
  try {
    const entries = Array.from(session.contactCache.entries());
    fs.writeFileSync(file, JSON.stringify(entries));
    logger.debug(
      { sessionId: session.id, count: entries.length },
      '💾 Contact cache saved to disk'
    );
  } catch (e) {
    logger.error({ sessionId: session.id, error: e.message }, '❌ Failed to save contact cache');
  }
}

/**
 * Loads the contact cache from disk.
 */
export function loadContactCache(session) {
  const file = path.join(getAuthDir(session.id), 'contact_cache.json');
  if (fs.existsSync(file)) {
    try {
      const entries = JSON.parse(fs.readFileSync(file, 'utf-8'));
      for (const [id, contact] of entries) {
        session.contactCache.set(id, contact);
      }
      logger.info(
        { sessionId: session.id, count: entries.length },
        '📂 Contact cache loaded from disk'
      );
    } catch (e) {
      logger.error({ sessionId: session.id, error: e.message }, '❌ Failed to load contact cache');
    }
  }
}

/**
 * Persists session stats (including lifetime stats and recent message lists) to disk.
 */
export function saveStats(session) {
  if (!session || !session.stats) return;
  const file = path.join(getAuthDir(session.id), 'stats.json');
  try {
    const payload = {
      ...session.stats,
      recentSent: session.recentSent || [],
      recentReceived: session.recentReceived || [],
      recentFailures: session.recentFailures || [],
    };
    fs.writeFileSync(file, JSON.stringify(payload, null, 2), 'utf-8');
  } catch (e) {
    logger.error({ sessionId: session.id, error: e.message }, '❌ Failed to save session stats');
  }
}

/**
 * Loads persisted stats and recent message queues from disk.
 */
export function loadStats(session) {
  const file = path.join(getAuthDir(session.id), 'stats.json');
  if (fs.existsSync(file)) {
    try {
      const persisted = JSON.parse(fs.readFileSync(file, 'utf-8'));
      if (persisted && typeof persisted === 'object') {
        session.stats.lifetime_sent = persisted.lifetime_sent || persisted.sent || 0;
        session.stats.lifetime_received = persisted.lifetime_received || persisted.received || 0;
        session.stats.lifetime_failed = persisted.lifetime_failed || persisted.failed || 0;
        session.stats.lifetime_reconnects =
          persisted.lifetime_reconnects || persisted.totalReconnects || 0;
        if (persisted.first_install_time) {
          session.stats.first_install_time = persisted.first_install_time;
        }
        if (Array.isArray(persisted.recentSent) && persisted.recentSent.length > 0) {
          session.recentSent = persisted.recentSent.slice(0, 10);
        }
        if (Array.isArray(persisted.recentReceived) && persisted.recentReceived.length > 0) {
          session.recentReceived = persisted.recentReceived.slice(0, 10);
        }
        if (Array.isArray(persisted.recentFailures) && persisted.recentFailures.length > 0) {
          session.recentFailures = persisted.recentFailures.slice(0, 10);
        }
        logger.info(
          { sessionId: session.id, lifetimeSent: session.stats.lifetime_sent },
          '📂 Session stats loaded from disk'
        );
      }
    } catch (e) {
      logger.error({ sessionId: session.id, error: e.message }, '❌ Failed to load session stats');
    }
  }
  if (!session.stats.first_install_time) {
    session.stats.first_install_time = Date.now();
  }
  session.stats.version = BAILEYS_VERSION;
  session.stats.baileys_channel = BAILEYS_CHANNEL;
  saveStats(session);
}

/**
 * Persists the chat cache to disk.
 */
export function saveChatCache(session) {
  if (!session || !session.chatCache) return;
  const file = path.join(getAuthDir(session.id), 'chat_cache.json');
  try {
    const entries = Array.from(session.chatCache.keys());
    fs.writeFileSync(file, JSON.stringify(entries), 'utf-8');
  } catch (e) {
    logger.error({ sessionId: session.id, error: e.message }, '❌ Failed to save chat cache');
  }
}

/**
 * Loads the chat cache from disk.
 */
export function loadChatCache(session) {
  const file = path.join(getAuthDir(session.id), 'chat_cache.json');
  if (fs.existsSync(file)) {
    try {
      const keys = JSON.parse(fs.readFileSync(file, 'utf-8'));
      for (const k of keys) {
        session.chatCache.set(k, true);
      }
      logger.info({ sessionId: session.id, count: keys.length }, '📂 Chat cache loaded from disk');
    } catch (e) {
      logger.error({ sessionId: session.id, error: e.message }, '❌ Failed to load chat cache');
    }
  }
}
