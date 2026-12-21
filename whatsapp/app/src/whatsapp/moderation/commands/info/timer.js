import { reply } from '../../../actions.js';
import { gt } from '../../engine/translations.js';
import { parseDuration, formatDuration } from '../admin/mutes.js';

const _timerRateLimit = new Map();
const _pendingTimers = new Map();

export function registerTimerCommand(registry) {
  registry.register(
    'timer',
    async (session, groupId, userId, args, config, isAdminUser, rawMsg) => {
      const prefix = config.commands?.prefix || '!';
      if (!args || args.length === 0) {
        await reply(
          session,
          groupId,
          { text: gt(config, 'bot_replies.cmd_timer_usage', { prefix }) },
          rawMsg
        );
        return;
      }

      // Rate limiting: maximum 3 timers per minute per user
      const timerUserKey = `${groupId || 'dm'}:${userId}`;
      const now = Date.now();
      let timerHits = (_timerRateLimit.get(timerUserKey) || []).filter((t) => now - t < 60000);
      if (timerHits.length >= 3 && !isAdminUser && !rawMsg?.key?.fromMe) {
        await reply(session, groupId, { text: gt(config, 'bot_replies.timer_rate_limit') }, rawMsg);
        return;
      }

      const durationStr = args[0];
      const durationMs = parseDuration(durationStr);
      // Minimum timer duration is 30 seconds
      if (!durationMs || durationMs < 30000) {
        await reply(
          session,
          groupId,
          { text: gt(config, 'bot_replies.timer_min_duration', { prefix }) },
          rawMsg
        );
        return;
      }
      // Maximum timer duration is 24 hours
      if (durationMs > 86400000) {
        await reply(
          session,
          groupId,
          { text: gt(config, 'bot_replies.timer_max_duration') },
          rawMsg
        );
        return;
      }

      timerHits.push(now);
      _timerRateLimit.set(timerUserKey, timerHits);

      const reason = args.slice(1).join(' ').trim();
      const reasonDesc = reason ? ` for "${reason}"` : '';

      await reply(
        session,
        groupId,
        {
          text: gt(config, 'bot_replies.timer_set', {
            duration: formatDuration(durationMs),
            reason: reasonDesc,
          }),
        },
        rawMsg
      );

      const timerKey = `timer:${groupId}:${userId}:${Date.now()}`;
      const tId = setTimeout(async () => {
        _pendingTimers.delete(timerKey);
        const cleanId = userId ? userId.split('@')[0].replace(/\D/g, '') : '';
        const targetJid = cleanId ? `${cleanId}@s.whatsapp.net` : groupId;
        await reply(
          session,
          groupId,
          {
            text: gt(config, 'bot_replies.timer_expired', {
              user: cleanId,
              reason: reason || 'Timer',
            }),
            mentions: [targetJid],
          },
          rawMsg
        );
      }, durationMs);
      if (tId.unref) tId.unref();
      _pendingTimers.set(timerKey, tId);
    },
    {
      adminOnly: false,
      aliases: ['remind', 'wecker', 'countdown'],
      help: 'Set a countdown timer or reminder (min 30s, max 3/min)',
    }
  );
}
