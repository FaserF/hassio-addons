import { getContentType } from '@whiskeysockets/baileys';
import { incomingPolicy } from '../incomingMedia.js';
import { logger } from '../../logger.js';
import { triggerWebhook } from '../../webhook.js';
import { t } from '../../locales/loader.js';
import { getGroupModerationConfig } from '../moderation/store.js';
import { trackReceived, trackSent, handleFirstContact, reply } from '../actions.js';
import { handleAutoResponder } from '../autoresponder/engine.js';
import { registerAckListener } from './ack.js';
import { registerReactionListener } from './reactions.js';
import { registerPresenceListener } from './presence.js';
import { syncWhatsAppToTelegram, startTelegramPolling } from '../telegram/listener.js';
import { handleModerationMessage } from '../moderation/engine.js';
import { handleWhatsAppVoiceSTT } from '../sttHandler.js';
import { processCommand } from '../moderation/commands.js';
import { evaluateMissedMessage } from '../startup/missedMessages.js';
import { handleOptOutCommand } from '../../rbac.js';
import {
  unwrapProtocolNode,
  extractEditedText,
  unwrapMessage,
  extractIncomingMessageText,
} from './protocol.js';
import { registerGroupParticipantListener, handleStubParticipantUpdates } from './participants.js';
import {
  handleProtocolMessageNodes,
  registerDeleteAndUpdateListeners,
} from './protocol_handlers.js';
import { parseIncomingMessageContent } from './message_parser.js';
import { resolveSenderInfo } from './sender_resolver.js';
import { handleHaAppCommands } from './app_commands.js';
import { normalizeJid } from '../../utils/security.js';

startTelegramPolling();

export { bindStore } from './store.js';
export { getChangelogUrl, checkSystemUpdates, monitorHACore } from './system.js';
export { unwrapProtocolNode, extractEditedText };

const mediaPolicy = incomingPolicy(process.env);

export function registerAllListeners(session) {
  registerAckListener(session);
  registerReactionListener(session);
  registerPresenceListener(session);
  registerGroupParticipantListener(session);
}

export function handleIncomingMessages(session) {
  session.sock.ev.on('messages.upsert', async (m) => {
    if (!m.messages || m.messages.length === 0) return;
    session.stats.received = (session.stats.received || 0) + m.messages.length;
    session.stats.lifetime_received = (session.stats.lifetime_received || 0) + m.messages.length;

    // Check for anti-spam opt-out command (/stoplogin, !stoplogin, /optout)
    for (const msg of m.messages) {
      if (!msg.key?.fromMe && msg.message) {
        const text = extractEditedText(msg.message).trim().toLowerCase();
        if (
          text === '/stoplogin' ||
          text === '!stoplogin' ||
          text === '/blocklogin' ||
          text === '/optout'
        ) {
          const senderJid = msg.key.participant || msg.key.remoteJid;
          const optedOut = handleOptOutCommand(senderJid);
          if (optedOut && session.sock) {
            try {
              const groupCfg = senderJid.endsWith('@g.us')
                ? getGroupModerationConfig(senderJid)
                : null;
              const lang = groupCfg?.language || 'en';
              await reply(session, msg, t(lang, 'bot_replies.opt_out_success'));
            } catch (_e) {}
          }
        }
      }
    }

    // Check for group system stub messages
    handleStubParticipantUpdates(session, m.messages);

    // Check for incoming REVOKE / edit / pin protocol nodes
    await handleProtocolMessageNodes(session, m.messages);

    const events = m.messages
      .filter((msg) => {
        if (msg.key.remoteJid === 'status@broadcast') return false;
        if (msg.messageStubType) return false; // Skip system notifications (member join/leave/promotions) from moderation processing
        if (
          unwrapProtocolNode(msg.message) ||
          msg.message?.protocolMessage ||
          msg.message?.editedMessage ||
          msg.message?.pinInChatMessage
        )
          return false; // Skip protocol control nodes (edits, deletes, pins) from raw text forwarding

        // Deduplicate incoming messages to prevent double execution on Signal ratchet / network retries
        if (msg.key?.id) {
          if (session.processedMessageIds?.has(msg.key.id)) {
            logger.debug(
              { msgId: msg.key.id },
              'Skipping duplicate message upsert (already processed)'
            );
            return false;
          }
          session.processedMessageIds?.set(msg.key.id, Date.now());
        }
        return true;
      })
      .map(async (msg) => {
        const realMsgObj = unwrapMessage(msg.message);
        const initialText = extractIncomingMessageText(msg, realMsgObj);
        const remoteJidAlt = msg.key.remoteJidAlt;
        let senderJid = msg.key.remoteJid;

        if (
          senderJid.endsWith('@lid') &&
          remoteJidAlt &&
          remoteJidAlt.endsWith('@s.whatsapp.net')
        ) {
          senderJid = remoteJidAlt;
        }

        const isGroup = senderJid.endsWith('@g.us');
        const groupCfg = isGroup ? getGroupModerationConfig(senderJid) : null;
        const lang = groupCfg?.language || 'en';
        const messageType = getContentType(realMsgObj);
        const parsed = await parseIncomingMessageContent({
          msg,
          realMsgObj,
          messageType,
          lang,
          session,
          senderJid,
          mediaPolicy,
          initialText,
        });
        if (parsed.skip) return;
        const {
          text,
          mediaUrl,
          mediaPath,
          mediaType,
          mimeType,
          caption,
          eventType,
          vote,
          isForwarded,
        } = parsed;

        const senderDisplay = senderJid.includes('@g.us') ? senderJid : senderJid.split('@')[0];
        const displayText = text || `[${messageType || 'Unknown'}]`;
        if (msg.key.fromMe) {
          // Self-sent message: track as sent
          trackSent(session, senderDisplay, displayText);
          // If message is in a Note to Self / own account chat, also track as received so it appears in Inbound Queue and HA received sensor
          const myId = session.sock?.user?.id
            ? normalizeJid(session.sock.user.id).split('@')[0]
            : '';
          const myLid = session.sock?.user?.lid
            ? normalizeJid(session.sock.user.lid).split('@')[0]
            : '';
          const myNum = session.stats?.my_number ? session.stats.my_number.replace(/\D/g, '') : '';
          const targetDigits = (msg.key.remoteJid || '').split('@')[0].replace(/\D/g, '');
          const isNoteToSelf =
            !msg.key.remoteJid.endsWith('@g.us') &&
            Boolean(
              targetDigits &&
              (targetDigits === myNum || targetDigits === myId || targetDigits === myLid)
            );
          if (isNoteToSelf) {
            trackReceived(session, senderDisplay, displayText);
          }
        } else {
          trackReceived(session, senderDisplay, displayText);
        }
        const { effectiveSenderNumber, senderName, personJid, isGroupAdmin, isAdminUser } =
          await resolveSenderInfo({ msg, session, senderJid, isGroup });

        const event = {
          id: msg.key.id,
          type: eventType,
          content: text,
          vote: vote,
          sender: isGroup ? personJid : senderJid,
          person_jid: personJid,
          sender_name: senderName,
          from: senderJid,
          sender_number: effectiveSenderNumber,
          is_group: isGroup,
          is_forwarded: isForwarded,
          media_url: mediaUrl,
          media_path: mediaPath,
          media_type: mediaType,
          media_mimetype: mimeType,
          caption: caption,
          raw: msg,
          session_id: session.id,
          is_admin: isAdminUser,
          is_group_admin: isGroupAdmin,
        };

        triggerWebhook(event);
        handleFirstContact(session, event);
        const resolvedGroupName = isGroup
          ? session.groupCache?.get(senderJid) ||
            session.chatCache?.get(senderJid)?.name ||
            senderJid
          : null;
        syncWhatsAppToTelegram(
          msg,
          senderJid,
          resolvedGroupName,
          senderName,
          text,
          mediaUrl,
          mediaPath,
          mediaType
        ).catch((syncErr) => {
          logger.warn({ error: syncErr.message }, 'Failed to sync WhatsApp message to Telegram');
        });

        logger.info(
          {
            senderJid,
            effectiveSenderNumber,
            isGroupAdmin,
            isAdminUser,
            textSnippet: text?.slice(0, 50),
          },
          '🛡️ Moderation evaluation for group message'
        );

        // Missed-messages check: skip or replay messages that arrived while offline
        const { shouldProcess } = await evaluateMissedMessage(session, msg);
        if (!shouldProcess) {
          return;
        }

        // 1. Process via Moderation Engine first (enforces Captcha verification, content locks, anti-spam, blacklist)
        const consumedByModeration = await handleModerationMessage(session, event);
        if (consumedByModeration) {
          logger.debug(
            { senderJid },
            'Message consumed by Moderation Engine (captcha/lock/penalty)'
          );
          return event;
        }

        // 2. Trigger Auto-Responder if not consumed by moderation
        handleAutoResponder(session, event);

        // 3. Process as command (requiring actual admin status for admin commands)
        let handledAsCommand = false;
        if (text) {
          handledAsCommand = await processCommand(
            session,
            msg,
            text,
            personJid,
            isAdminUser,
            senderJid
          );
        }

        if (!handledAsCommand && messageType === 'audioMessage') {
          await handleWhatsAppVoiceSTT(session, senderJid, msg);
        }

        return await handleHaAppCommands({
          session,
          msg,
          text,
          isGroup,
          isGroupAdmin,
          isAdminUser,
          personJid,
          senderJid,
          event,
        });
      });

    const resolvedEvents = await Promise.all(events);
    session.eventQueue.push(...resolvedEvents.filter(Boolean));
  });

  registerDeleteAndUpdateListeners(session);
}

export function getQuotedMessage(session, quotedMessageId) {
  if (!quotedMessageId) return undefined;
  const rawMsg = session.messageStore.get(quotedMessageId);
  if (rawMsg) return rawMsg;
  logger.warn({ quotedMessageId, sessionId: session.id }, 'Quoted message not found in store');
  return undefined;
}
