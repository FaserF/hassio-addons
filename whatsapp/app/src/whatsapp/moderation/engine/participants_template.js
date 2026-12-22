import { resolveCanonicalUserKey, resolveUserDisplayName } from '../../../utils/security.js';

export function formatMessageTemplate(
  template,
  { userId, participantJid, groupId, groupMeta, config, session } = {}
) {
  if (!template) return '';
  const now = new Date();
  const dateStr = now.toLocaleDateString('de-DE', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
  const timeStr = now.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });

  const groupTitle = groupMeta?.subject || (groupId ? groupId.split('@')[0] : '');
  const memberCount = groupMeta?.participants?.length
    ? String(groupMeta.participants.length)
    : 'N/A';

  const userLabel = resolveUserDisplayName(userId || participantJid, session, config?.greetings);
  const canonicalKey = resolveCanonicalUserKey(userId || participantJid, session);
  const mentionText =
    canonicalKey && !canonicalKey.startsWith('1576') ? `@${canonicalKey}` : userLabel;

  const pushname =
    (participantJid && session?.sock?.contacts?.[participantJid]?.notify) ||
    (participantJid && session?.sock?.contacts?.[participantJid]?.name) ||
    userLabel ||
    '';

  return template
    .replace(/{mention}/g, mentionText)
    .replace(/{user}/g, mentionText)
    .replace(/{name}/g, userLabel)
    .replace(/{pushname}/g, pushname)
    .replace(/{group}/g, groupTitle)
    .replace(/{subject}/g, groupTitle)
    .replace(/{title}/g, groupTitle)
    .replace(/{count}/g, memberCount)
    .replace(/{members}/g, memberCount)
    .replace(/{rules}/g, config?.rules?.text || 'Be respectful')
    .replace(/{date}/g, dateStr)
    .replace(/{time}/g, timeStr);
}
