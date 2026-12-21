import { logger } from '../../logger.js';
import { isAdmin, normalizeJid } from '../../utils/security.js';

export async function resolveSenderInfo({ msg, session, senderJid, isGroup }) {
        const senderCandidates = [
          msg.key?.participant,
          msg.key?.participantAlt,
          msg.participant,
          msg.key?.remoteJidAlt,
          msg.verifiedBizName,
          // In group chats where msg.key.participant might be absent in non-standard protocol nodes,
          // check if remoteJid is a user JID or extract any JID string from msg.key
          !msg.key?.remoteJid?.endsWith('@g.us') ? msg.key?.remoteJid : null,
        ].filter(
          (c) => typeof c === 'string' && (c.endsWith('@s.whatsapp.net') || c.endsWith('@lid'))
        );

        let effectiveSenderJid = senderCandidates[0] || '';
        if (!effectiveSenderJid) {
          if (msg.key.fromMe) {
            const selfPn = session.stats.my_number || session.sock?.user?.id?.split(':')[0];
            if (selfPn) effectiveSenderJid = `${selfPn}@s.whatsapp.net`;
          } else if (msg.key?.remoteJidAlt && typeof msg.key.remoteJidAlt === 'string') {
            effectiveSenderJid = msg.key.remoteJidAlt;
          }
        }
        if (effectiveSenderJid && !senderCandidates.includes(effectiveSenderJid)) {
          senderCandidates.push(effectiveSenderJid);
        }
        let effectiveSenderNumber = effectiveSenderJid
          ? effectiveSenderJid.split('@')[0].replace(/\D/g, '')
          : '';
        if (
          (!effectiveSenderNumber || effectiveSenderJid.endsWith('@lid')) &&
          session.contactCache
        ) {
          for (const cand of senderCandidates) {
            for (const c of session.contactCache.values()) {
              const cLid = c.lid ? normalizeJid(c.lid) : '';
              const cId = c.id ? normalizeJid(c.id) : '';
              if (cLid === normalizeJid(cand) || cId === normalizeJid(cand)) {
                const pnDigits = (cId || cLid).split('@')[0].replace(/\D/g, '');
                if (pnDigits) {
                  effectiveSenderNumber = pnDigits;
                  break;
                }
              }
            }
            if (effectiveSenderNumber && !effectiveSenderNumber.startsWith('1576')) break;
          }
        }
        if (!effectiveSenderNumber) {
          for (const cand of senderCandidates) {
            const d = String(cand).split('@')[0].replace(/\D/g, '');
            if (d) {
              effectiveSenderNumber = d;
              break;
            }
          }
        }

        const senderName = msg.pushName || session.contactCache.get(senderJid)?.name || '';

        const personJid = effectiveSenderJid;
        let isGroupAdmin = false;

        // In group chats, check if user is a real WhatsApp Group Admin via groupMetadata
        if (isGroup && session?.sock?.groupMetadata) {
          try {
            const meta = await session.sock.groupMetadata(senderJid);
            const candidateDigitsList = senderCandidates
              .map((c) => c.split('@')[0].replace(/\D/g, ''))
              .filter(Boolean);

            // Also check contactCache for LID <-> PN resolution
            if (session.contactCache) {
              for (const candJid of senderCandidates) {
                for (const c of session.contactCache.values()) {
                  const cLid = c.lid ? normalizeJid(c.lid) : '';
                  const cId = c.id ? normalizeJid(c.id) : '';
                  if (cLid === normalizeJid(candJid) || cId === normalizeJid(candJid)) {
                    const pnDigits = (cId || cLid).split('@')[0].replace(/\D/g, '');
                    if (pnDigits && !candidateDigitsList.includes(pnDigits)) {
                      candidateDigitsList.push(pnDigits);
                    }
                  }
                }
              }
            }

            const part = meta?.participants?.find((p) => {
              const pId = p.id ? normalizeJid(p.id) : '';
              const pDigits = pId.split('@')[0].replace(/\D/g, '');
              if (!pDigits) return false;
              if (senderCandidates.some((candJid) => pId === normalizeJid(candJid))) return true;
              return candidateDigitsList.some((cd) => {
                if (!cd) return false;
                if (cd === pDigits) return true;
                if (cd.length >= 7 && pDigits.length >= 7) {
                  return cd.endsWith(pDigits) || pDigits.endsWith(cd);
                }
                return false;
              });
            });
            if (part && (part.admin === 'admin' || part.admin === 'superadmin')) {
              isGroupAdmin = true;
            }
            logger.info(
              { senderJid, matchedPartId: part?.id, partAdminRole: part?.admin, isGroupAdmin },
              '🔍 Group admin lookup resolved'
            );
          } catch (metaErr) {
            logger.warn(
              { groupId: senderJid, error: metaErr?.message },
              '⚠️ Could not fetch groupMetadata to determine admin status'
            );
          }
        }

        const isAdminUser = Boolean(
          msg.key.fromMe || (isGroup ? isGroupAdmin : isAdmin(personJid, session))
        );
  return { effectiveSenderNumber, senderName, personJid, isGroupAdmin, isAdminUser };
}
