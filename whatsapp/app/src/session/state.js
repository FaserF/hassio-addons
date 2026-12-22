import path from 'path';
import fs from 'fs';
import { DATA_DIR, AUTH_DIR } from '../config.js';
import { formatHATime } from '../utils/format.js';

export const sessions = new Map();
export const SESSION_ID_REGEX = /^[a-zA-Z0-9_.-]+$/;

/**
 * Sanitizes a session ID to prevent path traversal and ensure safe characters.
 */
export function sanitizeSessionId(sessionId) {
  if (!sessionId) return 'default';
  if (typeof sessionId === 'object' && sessionId !== null) {
    sessionId = sessionId.id || sessionId.session_id || 'default';
  }
  if (typeof sessionId !== 'string') return 'default';
  const base = path.basename(sessionId);
  const sanitized = base.replace(/[^\w.-]/g, '');

  if (!sanitized || sanitized === '..' || !SESSION_ID_REGEX.test(sanitized)) {
    return 'default';
  }
  return sanitized.toLowerCase();
}

/**
 * Retrieves the authorization directory for a given session.
 */
export function getAuthDir(sessionId) {
  const safeSessionId = sanitizeSessionId(sessionId);
  const dir =
    safeSessionId === 'default' ? AUTH_DIR : path.join(DATA_DIR, 'sessions', safeSessionId);
  if (!fs.existsSync(dir)) {
    try {
      fs.mkdirSync(dir, { recursive: true });
    } catch (e) {
      if (e.code !== 'EACCES') throw e;
    }
  }
  return dir;
}

/**
 * Adds a log entry to the session's in-memory log.
 */
export function addLog(session, msg, type = 'info') {
  const timestamp = formatHATime(new Date());
  session.connectionLogs.unshift({ timestamp, msg, type });
  if (session.connectionLogs.length > 50) session.connectionLogs.pop();
}
