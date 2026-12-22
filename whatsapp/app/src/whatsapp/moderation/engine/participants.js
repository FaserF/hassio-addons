import {
  loadModerationStore,
  getGroupModerationConfig,
  clearModerationStoreCache,
} from '../store.js';
import { logger } from '../../../logger.js';
import { formatMessageTemplate } from './participants_template.js';
import { handleParticipantJoin } from './participants_join.js';
import { handleParticipantLeave } from './participants_leave.js';

export { formatMessageTemplate };

export const participantEventDeduper = new Map(); // key -> timestamp

export function clearParticipantEventDeduper() {
  participantEventDeduper.clear();
}

export async function handleModerationParticipantUpdate(session, update) {
  const groupId = update.id;
  if (!groupId || !groupId.endsWith('@g.us')) return;

  const action = update.action || 'add';
  const participants = update.participants || [];
  const now = Date.now();

  // Deduplicate identical participant events firing within 10 seconds
  // (Baileys fires both group-participants.update AND messageStubType for the exact same event)
  const filteredParticipants = participants.filter((p) => {
    const pStr = typeof p === 'string' ? p : p?.id || p?.jid || '';
    const cleanUser = pStr.split('@')[0].split(':')[0].replace(/\D/g, '') || pStr;
    const key = `${groupId}:${action}:${cleanUser}`;
    const lastTime = participantEventDeduper.get(key) || 0;
    if (now - lastTime < 10000) {
      return false; // Skip duplicate event
    }
    participantEventDeduper.set(key, now);
    return true;
  });

  if (filteredParticipants.length === 0) {
    logger.debug(
      { groupId, action },
      '👥 Skipping duplicate participant update event within window'
    );
    return;
  }

  // Force a fresh disk-read for every join/leave event so stale in-memory
  // cache can never suppress greeting/captcha messages.
  clearModerationStoreCache();
  const store = loadModerationStore();
  if (!store.global_enabled) {
    logger.debug({ groupId }, '🔇 Participant update: global moderation disabled, skipping');
    return;
  }

  // No triggering message for join/leave events — quoting disabled for these
  const rawMsg = null;

  const config = getGroupModerationConfig(groupId);
  // Note: We intentionally do NOT gate on config.enabled here.
  // Greetings, captcha, and ban enforcement are per-feature flags
  // and should work regardless of whether the full moderation engine is enabled.
  logger.info(
    {
      groupId,
      action,
      participantsCount: participants.length,
      greetings: config.greetings,
      rulesShowOnJoin: config.rules?.show_on_join,
    },
    '👥 Participant update — loaded config'
  );

  if (action === 'add' || action === 'invite' || action === 'join') {
    await handleParticipantJoin({
      session,
      groupId,
      action,
      update,
      participants,
      filteredParticipants,
      store,
      config,
      rawMsg,
    });
  } else if (action === 'remove' || action === 'leave') {
    await handleParticipantLeave({
      session,
      groupId,
      action,
      filteredParticipants,
      store,
      config,
      rawMsg,
    });
  }
}
