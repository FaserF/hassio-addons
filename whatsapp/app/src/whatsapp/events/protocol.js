export function unwrapProtocolNode(m) {
  if (!m) return null;
  if (m.protocolMessage) {
    if (
      m.protocolMessage.type === 5 ||
      m.protocolMessage.type === 'PIN_IN_CHAT' ||
      String(m.protocolMessage.type) === '5' ||
      m.protocolMessage.pinInChatMessage
    ) {
      return {
        type: 5,
        pinInChatMessage: m.protocolMessage.pinInChatMessage || m.protocolMessage,
        key: m.protocolMessage.key || m.protocolMessage.pinInChatMessage?.key,
      };
    }
    if (
      m.protocolMessage.type === 14 ||
      m.protocolMessage.type === 'MESSAGE_EDIT' ||
      String(m.protocolMessage.type) === '14' ||
      m.protocolMessage.editedMessage
    ) {
      return {
        type: 14,
        editedMessage: m.protocolMessage.editedMessage || m.protocolMessage,
        key: m.protocolMessage.key || m.protocolMessage.editedMessage?.key || m.key,
      };
    }
    return m.protocolMessage;
  }
  if (m.pinInChatMessage)
    return { type: 5, pinInChatMessage: m.pinInChatMessage, key: m.pinInChatMessage.key };
  if (m.editedMessage) {
    if (m.editedMessage.message?.protocolMessage)
      return {
        type: 14,
        editedMessage:
          m.editedMessage.message.protocolMessage.editedMessage || m.editedMessage.message,
        key: m.editedMessage.message.protocolMessage.key || m.editedMessage.key || m.key,
      };
    if (m.editedMessage.protocolMessage)
      return {
        type: 14,
        editedMessage: m.editedMessage.protocolMessage.editedMessage || m.editedMessage,
        key: m.editedMessage.protocolMessage.key || m.editedMessage.key || m.key,
      };
    return {
      type: 14,
      editedMessage: m.editedMessage.message || m.editedMessage,
      key: m.editedMessage.key || m.editedMessage.message?.key || m.key,
    };
  }
  if (m.ephemeralMessage?.message) return unwrapProtocolNode(m.ephemeralMessage.message);
  if (m.viewOnceMessage?.message) return unwrapProtocolNode(m.viewOnceMessage.message);
  if (m.viewOnceMessageV2?.message) return unwrapProtocolNode(m.viewOnceMessageV2.message);
  if (m.viewOnceMessageV2Extension?.message)
    return unwrapProtocolNode(m.viewOnceMessageV2Extension.message);
  if (m.documentWithCaptionMessage?.message)
    return unwrapProtocolNode(m.documentWithCaptionMessage.message);
  if (m.deviceSentMessage?.message) return unwrapProtocolNode(m.deviceSentMessage.message);
  if (m.botInvokeMessage?.message) return unwrapProtocolNode(m.botInvokeMessage.message);
  return null;
}

export function extractEditedText(node) {
  if (!node) return '';
  if (typeof node === 'string') return node.trim();
  const unwrap = (m, depth = 0) => {
    if (!m || depth > 8) return null;
    if (typeof m === 'string') return m;
    if (m.conversation) return m.conversation;
    if (m.extendedTextMessage?.text) return m.extendedTextMessage.text;
    if (m.text) return m.text;
    if (m.caption) return m.caption;
    if (m.protocolMessage?.editedMessage) return unwrap(m.protocolMessage.editedMessage, depth + 1);
    if (m.protocolMessage?.message) return unwrap(m.protocolMessage.message, depth + 1);
    if (m.editedMessage?.message) return unwrap(m.editedMessage.message, depth + 1);
    if (m.editedMessage) return unwrap(m.editedMessage, depth + 1);
    if (m.ephemeralMessage?.message) return unwrap(m.ephemeralMessage.message, depth + 1);
    if (m.viewOnceMessage?.message) return unwrap(m.viewOnceMessage.message, depth + 1);
    if (m.viewOnceMessageV2?.message) return unwrap(m.viewOnceMessageV2.message, depth + 1);
    if (m.viewOnceMessageV2Extension?.message)
      return unwrap(m.viewOnceMessageV2Extension.message, depth + 1);
    if (m.documentWithCaptionMessage?.message)
      return unwrap(m.documentWithCaptionMessage.message, depth + 1);
    if (m.imageMessage?.caption) return m.imageMessage.caption;
    if (m.videoMessage?.caption) return m.videoMessage.caption;
    if (m.documentMessage?.caption) return m.documentMessage.caption;
    if (m.audioMessage?.caption) return m.audioMessage.caption;
    if (m.message) return unwrap(m.message, depth + 1);
    return null;
  };
  const res = unwrap(node);
  return typeof res === 'string' ? res.trim() : '';
}

export const unwrapMessage = (m) => {
          if (!m) return {};
          if (m.ephemeralMessage?.message) return unwrapMessage(m.ephemeralMessage.message);
          if (m.viewOnceMessage?.message) return unwrapMessage(m.viewOnceMessage.message);
          if (m.viewOnceMessageV2?.message) return unwrapMessage(m.viewOnceMessageV2.message);
          if (m.viewOnceMessageV2Extension?.message)
            return unwrapMessage(m.viewOnceMessageV2Extension.message);
          if (m.documentWithCaptionMessage?.message)
            return unwrapMessage(m.documentWithCaptionMessage.message);
          if (m.protocolMessage?.editedMessage)
            return unwrapMessage(m.protocolMessage.editedMessage);
          if (m.editedMessage?.message) return unwrapMessage(m.editedMessage.message);
          if (m.editedMessage) return unwrapMessage(m.editedMessage);
          return m;
        };

export function extractIncomingMessageText(msg, realMsgObj) {
        const extMsg = realMsgObj?.extendedTextMessage;
        const matchedText = extMsg?.matchedText || '';
        let text =
          realMsgObj?.conversation ||
          extMsg?.text ||
          matchedText ||
          realMsgObj?.buttonsResponseMessage?.selectedDisplayText ||
          realMsgObj?.templateButtonReplyMessage?.selectedId ||
          realMsgObj?.imageMessage?.caption ||
          realMsgObj?.videoMessage?.caption ||
          realMsgObj?.documentMessage?.caption ||
          realMsgObj?.audioMessage?.caption ||
          '';
        // Fallback: If primary text extraction is empty or doesn't contain a link/domain,
        // perform a deep recursive property search on the entire message node to extract any string content / URL.
        // DO NOT perform fallback extraction on reactionMessage nodes!
        if (
          !text &&
          !realMsgObj?.reactionMessage &&
          !/(https?:\/\/|t\.me\/|wa\.me\/|chat\.whatsapp\.com\/)/i.test(text || '')
        ) {
          const extractStrings = (obj, depth = 0) => {
            if (!obj || depth > 5) return [];
            let found = [];
            if (typeof obj === 'string') {
              const trimmed = obj.trim();
              if (
                trimmed &&
                !/^[0-9A-F]{16,32}$/i.test(trimmed) &&
                !/@(g\.us|s\.whatsapp\.net|lid)$/i.test(trimmed)
              ) {
                found.push(trimmed);
              }
            } else if (typeof obj === 'object') {
              for (const key of Object.keys(obj)) {
                // Skip keys that hold raw binary buffers, keys, or IDs
                if (
                  [
                    'mediaKey',
                    'fileSha256',
                    'fileEncSha256',
                    'directPath',
                    'url',
                    'clientUrl',
                    'deprecatedMms3Url',
                    'jpegThumbnail',
                    'streamingSidecar',
                    'encApiKey',
                    'vcard',
                    'vCard',
                    'degreesLatitude',
                    'degreesLongitude',
                    'accuracyInMeters',
                    'speedInMps',
                    'degreesClockwiseFromMagneticNorth',
                    'protocolMessage',
                    'editedMessage',
                    'key',
                    'id',
                    'remoteJid',
                    'participant',
                    'remoteJidAlt',
                    'participantAlt',
                  ].includes(key)
                )
                  continue;
                found = found.concat(extractStrings(obj[key], depth + 1));
              }
            }
            return found;
          };
          const allStrings = extractStrings(msg.message);
          const urlMatch = allStrings.find(
            (s) =>
              /(https?:\/\/|t\.me\/|wa\.me\/|chat\.whatsapp\.com\/)/i.test(s) &&
              !/(a\.whatsapp\.net|mmg\.whatsapp\.net)/i.test(s)
          );
          if (urlMatch && !text.includes(urlMatch)) {
            text = text ? `${text} ${urlMatch}` : urlMatch;
          } else if (!text && allStrings.length > 0) {
            text = allStrings.join(' ');
          }
        }
  return text;
}
