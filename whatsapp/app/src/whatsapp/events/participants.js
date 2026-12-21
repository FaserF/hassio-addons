import { logger } from '../../logger.js';
import { syncWhatsAppGroupEventToTelegram } from '../telegram/listener.js';
import { handleModerationParticipantUpdate, isSelfParticipant } from '../moderation/engine.js';

const processedParticipantEvents = new Map();

export function registerGroupParticipantListener(session) {
  if (session.sock?.ev) {
    session.sock.ev.on('group-participants.update', async (update) => {
      try {
        logger.info(
          { updateId: update?.id, action: update?.action, participants: update?.participants },
          '👥 Received group-participants.update event from Baileys'
        );
        const normalizedParticipants = (update?.participants || [])
          .map((p) => {
            let str =
              typeof p === 'object' && p !== null
                ? p.id || p.jid || p.user || p.phoneNumber || ''
                : String(p || '');
            if (typeof p === 'object' && p !== null && p.phoneNumber) {
              const cleanPn = String(p.phoneNumber).replace(/\D/g, '');
              if (cleanPn) return `${cleanPn}@s.whatsapp.net`;
            }
            if (str.startsWith('{') || str.includes('id')) {
              try {
                const parsed = JSON.parse(str);
                str = parsed.id || parsed.jid || parsed.user || str;
              } catch (e) {
                /* ignore */
              }
            }
            if (!str) return null;
            // Extract clean phone JID or LID if embedded in error/log text
            const jidMatch = str.match(/(\d{8,}@(s\.whatsapp\.net|lid))/i);
            if (jidMatch) return jidMatch[1].toLowerCase();
            const digits = str.split('@')[0].replace(/\D/g, '');
            if (!digits) return null;
            return `${digits}@s.whatsapp.net`;
          })
          .filter(Boolean);

        if (update?.id && update?.action && normalizedParticipants.length > 0) {
          const departureAction =
            update.action === 'remove' || update.action === 'leave' ? 'departure' : update.action;
          const updateWindowKey = `part_upd:${update.id}:${departureAction}:${normalizedParticipants.sort().join(',')}`;
          const now = Date.now();
          const existing = processedParticipantEvents.get(updateWindowKey);
          if (existing && now - existing.ts < 15000) {
            // Special case: If existing event was generic 'remove' and new event is explicit 'leave', allow 'leave' to override!
            if (existing.action === 'remove' && update.action === 'leave') {
              logger.info(
                { groupId: update.id },
                '🔄 Explicit voluntary leave event received after generic remove — upgrading action'
              );
            } else {
              logger.debug(
                { groupId: update.id, action: update.action },
                '⏩ Skipping duplicate participant update from ev event'
              );
              return;
            }
          }
          processedParticipantEvents.set(updateWindowKey, { ts: now, action: update.action });
        }

        if (update?.id && session?.sock?.groupMetadata) {
          try {
            // Evict Baileys group metadata cache so fresh admin rights take effect immediately
            if (typeof session.sock.groupMetadata.delete === 'function') {
              session.sock.groupMetadata.delete(update.id);
            }
          } catch (_e) {}
        }

        const resolvedGroupName = session.groupCache?.get(update.id) || update.id;
        syncWhatsAppGroupEventToTelegram(
          update.id,
          resolvedGroupName,
          update.action,
          normalizedParticipants
        );

        await handleModerationParticipantUpdate(session, {
          ...update,
          participants: normalizedParticipants,
        });
      } catch (err) {
        logger.error({ error: err.message }, 'Error in moderation participant update handler');
      }
    });
  }
}

export function handleStubParticipantUpdates(session, messages) {
    for (const msg of messages) {
      if (msg.messageStubType && msg.key?.remoteJid?.endsWith('@g.us')) {
        const groupId = msg.key.remoteJid;
        logger.info(
          {
            groupId,
            stubType: msg.messageStubType,
            stubParams: msg.messageStubParameters,
            participant: msg.participant,
            keyParticipant: msg.key?.participant,
            keyParticipantAlt: msg.key?.participantAlt,
          },
          '📩 Received group messageStubType notification'
        );
        let rawParticipants = (msg.messageStubParameters || []).filter(Boolean);

        if (rawParticipants.length === 0) {
          const candidates = [
            msg.participant,
            msg.key?.participantAlt,
            msg.key?.remoteJidAlt,
            msg.key?.participant,
          ].filter(Boolean);

          // Exclude self bot ID if other candidates exist (so we identify the joining user, not the bot key)
          const nonSelfCandidates = candidates.filter((c) => !isSelfParticipant(c, session));
          rawParticipants = nonSelfCandidates;
        }

        const st = msg.messageStubType;
        const stNum = Number(st);
        const stStr = String(st).toUpperCase();

        let action = null;
        if (
          st === 27 ||
          st === 31 ||
          st === 71 ||
          st === 140 ||
          st === 141 ||
          st === 151 ||
          st === 161 ||
          st === 166 ||
          st === 168 ||
          st === 189 ||
          stNum === 27 ||
          stNum === 31 ||
          stNum === 71 ||
          stNum === 140 ||
          stNum === 141 ||
          stNum === 151 ||
          stNum === 161 ||
          stNum === 166 ||
          stNum === 168 ||
          stNum === 189 ||
          (stStr.includes('ADD') && !stStr.includes('DEMOTE')) ||
          stStr.includes('JOIN')
        ) {
          action = 'add';
        } else if (st === 32 || stNum === 32 || stStr.includes('LEAVE')) {
          action = 'leave';
        } else if (
          st === 28 ||
          st === 33 ||
          stNum === 28 ||
          stNum === 33 ||
          (stStr.includes('REMOVE') && !stStr.includes('DEMOTE'))
        ) {
          action = 'remove';
        } else if (
          st === 29 ||
          st === 30 ||
          st === 147 ||
          st === 148 ||
          stNum === 29 ||
          stNum === 30 ||
          stNum === 147 ||
          stNum === 148 ||
          stStr.includes('PROMOTE') ||
          stStr.includes('DEMOTE')
        ) {
          action =
            st === 30 || stNum === 30 || st === 148 || stNum === 148 || stStr.includes('DEMOTE')
              ? 'demote'
              : 'promote';
        }

        // Normalize participants array to ensure full clean JID strings (e.g. "49123456789@s.whatsapp.net")
        const rawNormalized = rawParticipants
          .map((p) => {
            let str =
              typeof p === 'object' && p !== null
                ? p.id || p.jid || p.user || p.phoneNumber || ''
                : String(p || '');
            if (typeof p === 'object' && p !== null && p.phoneNumber) {
              const cleanPn = String(p.phoneNumber).replace(/\D/g, '');
              if (cleanPn) return `${cleanPn}@s.whatsapp.net`;
            }
            if (str.startsWith('{') || str.includes('id')) {
              try {
                const parsed = JSON.parse(str);
                str = parsed.id || parsed.jid || parsed.user || str;
              } catch (e) {
                /* ignore */
              }
            }
            if (!str) return null;
            // Extract clean phone JID or LID if embedded in error/log text
            const jidMatch = str.match(/(\d{8,}@(s\.whatsapp\.net|lid))/i);
            if (jidMatch) return jidMatch[1].toLowerCase();
            const digits = str.split('@')[0].replace(/\D/g, '');
            if (!digits) return null;
            return `${digits}@s.whatsapp.net`;
          })
          .filter(Boolean);

        // Deduplicate participants to prevent duplicate entries when Baileys passes both PN and LID for the same user
        const seenPNs = new Set();
        const normalizedParticipants = [];
        for (const p of rawNormalized) {
          const pn = p.split('@')[0];
          if (!seenPNs.has(pn)) {
            seenPNs.add(pn);
            normalizedParticipants.push(p);
          }
        }

        if (action && normalizedParticipants.length > 0) {
          // Deduplicate events to prevent double processing (since Baileys emits both group-participants.update and messageStubType for the same change)
          const departureAction = action === 'remove' || action === 'leave' ? 'departure' : action;
          const updateWindowKey = `part_upd:${groupId}:${departureAction}:${normalizedParticipants.sort().join(',')}`;
          const now = Date.now();
          const existing = processedParticipantEvents.get(updateWindowKey);
          if (existing && now - existing.ts < 15000) {
            // Special case: If existing event was generic 'remove' and new event is explicit 'leave', allow 'leave' to override!
            if (existing.action === 'remove' && action === 'leave') {
              logger.info(
                { groupId },
                '🔄 Explicit voluntary leave event received after generic remove — upgrading action'
              );
            } else {
              logger.debug(
                { groupId, action },
                '⏩ Skipping duplicate participant update from messageStubType'
              );
              continue;
            }
          }
          processedParticipantEvents.set(updateWindowKey, { ts: now, action });
          // Cleanup old keys
          if (processedParticipantEvents.size > 100) {
            for (const [k, obj] of processedParticipantEvents.entries()) {
              if (now - (obj?.ts || 0) > 30000) processedParticipantEvents.delete(k);
            }
          }

          logger.info(
            {
              groupId,
              action,
              stubType: msg.messageStubType,
              rawParticipants,
              normalizedParticipants,
            },
            '👥 Participant update detected via messageStubType'
          );
          if (groupId && session?.sock?.groupMetadata) {
            try {
              if (typeof session.sock.groupMetadata.delete === 'function') {
                session.sock.groupMetadata.delete(groupId);
              }
            } catch (_e) {}
          }

          const resolvedGroupName = session.groupCache?.get(groupId) || groupId;
          syncWhatsAppGroupEventToTelegram(
            groupId,
            resolvedGroupName,
            action,
            normalizedParticipants
          );

          handleModerationParticipantUpdate(session, {
            id: groupId,
            action,
            participants: normalizedParticipants,
          }).catch((err) => {
            logger.error({ error: err.message }, 'Error handling stubType participant update');
          });
        } else {
          logger.debug(
            {
              groupId,
              stubType: msg.messageStubType,
              stubParams: msg.messageStubParameters,
            },
            'ℹ️ Group messageStubType received (not mapped to add/remove action)'
          );
        }
      }
    }
}
