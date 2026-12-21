import { logger } from '../../logger.js';
import {
  syncWhatsAppDeleteToTelegram,
  syncWhatsAppEditToTelegram,
  syncWhatsAppPinToTelegram,
} from '../telegram/listener.js';
import { deleteTranslationIfExists, updateTranslationIfExists } from '../moderation/engine.js';
import { trackPinnedMessage, untrackPinnedMessage } from '../moderation/commands/admin/content.js';
import { unwrapProtocolNode, extractEditedText } from './protocol.js';

export async function handleProtocolMessageNodes(session, messages) {
    for (const msg of messages) {
      const protNode = unwrapProtocolNode(msg.message);
      if (
        protNode &&
        (protNode.type === 0 || protNode.type === 'REVOKE' || String(protNode.type) === '0')
      ) {
        const deletedId = protNode.key?.id;
        const targetJid = protNode.key?.remoteJid || msg.key?.remoteJid;
        if (deletedId && targetJid) {
          logger.info(
            { deletedId, targetJid },
            '🗑️ Detected WhatsApp message deletion (protocolMessage REVOKE)'
          );
          deleteTranslationIfExists(session, targetJid, deletedId);
          syncWhatsAppDeleteToTelegram(deletedId, targetJid);
        }
      } else if (
        protNode &&
        (protNode.type === 14 || protNode.type === 'MESSAGE_EDIT' || String(protNode.type) === '14')
      ) {
        const editedWaMsgId = protNode.key?.id || msg.key?.id;
        const targetJid = protNode.key?.remoteJid || msg.key?.remoteJid;
        const newText = extractEditedText(protNode.editedMessage || msg.message);
        if (editedWaMsgId && targetJid && newText) {
          logger.info(
            { editedWaMsgId, targetJid },
            '✏️ Detected WhatsApp message edit (protocolMessage MESSAGE_EDIT)'
          );
          const isGroup = targetJid.endsWith('@g.us');
          const groupName = isGroup ? session.groupCache?.get(targetJid) || targetJid : '';
          const senderName = msg.pushName || session.contactCache?.get(targetJid)?.name || '';
          await syncWhatsAppEditToTelegram(
            editedWaMsgId,
            targetJid,
            newText,
            groupName,
            senderName,
            msg.key?.id
          );
          await updateTranslationIfExists(session, targetJid, editedWaMsgId, newText);
          if (msg.key?.id && msg.key.id !== editedWaMsgId) {
            await updateTranslationIfExists(session, targetJid, msg.key.id, newText);
          }
        }
      } else if (
        protNode &&
        (protNode.type === 5 ||
          protNode.type === 'PIN_IN_CHAT' ||
          String(protNode.type) === '5' ||
          protNode.pinInChatMessage)
      ) {
        const pinObj = protNode.pinInChatMessage || protNode;
        const pinnedWaMsgId = pinObj.key?.id || protNode.key?.id;
        const targetJid = pinObj.key?.remoteJid || protNode.key?.remoteJid || msg.key?.remoteJid;
        const pinType = pinObj.type !== undefined ? pinObj.type : 1;
        if (pinnedWaMsgId && targetJid) {
          const isPinned = pinType === 1;
          logger.info(
            { pinnedWaMsgId, targetJid, isPinned },
            '📌 Detected WhatsApp message pin update (protocolMessage PIN_IN_CHAT)'
          );
          let pinnedText = '';
          const stored = session.messageStore?.get(pinnedWaMsgId);
          if (stored?.message) {
            const mObj = stored.message;
            pinnedText =
              mObj?.conversation ||
              mObj?.extendedTextMessage?.text ||
              mObj?.imageMessage?.caption ||
              mObj?.videoMessage?.caption ||
              mObj?.documentMessage?.caption ||
              '';
          }
          if (isPinned) {
            trackPinnedMessage(
              targetJid,
              pinnedWaMsgId,
              pinObj.key?.participant,
              pinObj.key?.fromMe,
              pinnedText
            );
          } else {
            untrackPinnedMessage(targetJid, pinnedWaMsgId);
          }
          const isGroup = targetJid.endsWith('@g.us');
          const groupName = isGroup ? session.groupCache?.get(targetJid) || targetJid : '';
          const senderName = msg.pushName || session.contactCache?.get(targetJid)?.name || '';
          syncWhatsAppPinToTelegram(
            pinnedWaMsgId,
            targetJid,
            isPinned,
            pinnedText,
            senderName,
            groupName
          );
        }
      }
    }
}

export function registerDeleteAndUpdateListeners(session) {
  if (session.sock?.ev) {
    session.sock.ev.on('messages.delete', async (item) => {
      try {
        const keys = Array.isArray(item) ? item : item?.keys || (item?.key ? [item.key] : []);
        for (const key of keys) {
          if (key && key.id && key.remoteJid) {
            logger.info(
              { id: key.id, remoteJid: key.remoteJid },
              '🗑️ Received messages.delete event from Baileys'
            );
            syncWhatsAppDeleteToTelegram(key.id, key.remoteJid);
          }
        }
      } catch (err) {
        logger.debug({ error: err.message }, 'Error handling messages.delete event');
      }
    });

    session.sock.ev.on('messages.update', async (updates) => {
      try {
        for (const item of updates || []) {
          const update = item.update || {};
          const key = item.key || update.key;
          const prot = unwrapProtocolNode(update.message);
          if (prot && (prot.type === 0 || prot.type === 'REVOKE' || String(prot.type) === '0')) {
            const deletedId = prot.key?.id || key?.id;
            const targetJid = prot.key?.remoteJid || key?.remoteJid;
            if (deletedId && targetJid) {
              logger.info(
                { deletedId, targetJid },
                '🗑️ Received messages.update (REVOKE) event from Baileys'
              );
              syncWhatsAppDeleteToTelegram(deletedId, targetJid);
            }
          } else if (
            (prot &&
              (prot.type === 14 || prot.type === 'MESSAGE_EDIT' || String(prot.type) === '14')) ||
            update.message
          ) {
            const editedWaMsgId = prot?.key?.id || key?.id;
            const targetJid = prot?.key?.remoteJid || key?.remoteJid;
            const newText = extractEditedText(prot?.editedMessage || update.message);
            if (editedWaMsgId && targetJid && newText) {
              logger.info(
                { editedWaMsgId, targetJid },
                '✏️ Received messages.update (MESSAGE_EDIT) event from Baileys'
              );
              const isGroup = targetJid.endsWith('@g.us');
              const groupName = isGroup ? session.groupCache?.get(targetJid) || targetJid : '';
              const senderName = session.contactCache?.get(targetJid)?.name || '';
              await syncWhatsAppEditToTelegram(
                editedWaMsgId,
                targetJid,
                newText,
                groupName,
                senderName
              );
              await updateTranslationIfExists(session, targetJid, editedWaMsgId, newText);
            }
          } else if (
            prot &&
            (prot.type === 5 ||
              prot.type === 'PIN_IN_CHAT' ||
              String(prot.type) === '5' ||
              prot.pinInChatMessage)
          ) {
            const pinObj = prot.pinInChatMessage || prot;
            const pinnedWaMsgId = pinObj.key?.id || prot.key?.id || key?.id;
            const targetJid = pinObj.key?.remoteJid || prot.key?.remoteJid || key?.remoteJid;
            const pinType = pinObj.type !== undefined ? pinObj.type : 1;
            if (pinnedWaMsgId && targetJid) {
              const isPinned = pinType === 1;
              logger.info(
                { pinnedWaMsgId, targetJid, isPinned },
                '📌 Received messages.update (PIN_IN_CHAT) event from Baileys'
              );
              syncWhatsAppPinToTelegram(pinnedWaMsgId, targetJid, isPinned);
            }
          }
        }
      } catch (err) {
        logger.debug({ error: err.message }, 'Error handling messages.update event');
      }
    });
  }
}
