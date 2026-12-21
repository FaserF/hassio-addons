import { reply } from '../../../actions.js';
import { normalizeJid } from '../../../../utils/security.js';
import { gt } from '../../engine/translations.js';

const _rollRateLimit = new Map();

export function registerRollAndCoinCommands(registry) {
  registry.register(
    'roll',
    async (session, groupId, userId, args, config, isAdminUser, rawMsg) => {
      // Rate limiting: maximum 3 rolls per 10 seconds per user
      const rollUserKey = `${groupId || 'dm'}:${userId}`;
      const now = Date.now();
      let rollHits = (_rollRateLimit.get(rollUserKey) || []).filter((t) => now - t < 10000);
      if (rollHits.length >= 3 && !isAdminUser && !rawMsg?.key?.fromMe) {
        await reply(session, groupId, { text: gt(config, 'bot_replies.roll_rate_limit') }, rawMsg);
        return;
      }
      rollHits.push(now);
      _rollRateLimit.set(rollUserKey, rollHits);

      const argsStr = (args || []).join(' ').trim();
      const lowerArgs = argsStr.toLowerCase();

      // 0. Subcommand: Help
      if (lowerArgs === 'help' || lowerArgs === 'hilfe' || lowerArgs === '?') {
        const prefix = config.commands?.prefix || '!';
        const helpText = gt(config, 'bot_replies.dice_usage', { prefix });
        await reply(session, groupId, { text: helpText }, rawMsg);
        return;
      }

      // 1. Subcommand: Coin Flip
      if (['coin', 'flip', 'coinflip', 'münze', 'muenze', 'kopfoderzahl'].includes(lowerArgs)) {
        const outcome =
          Math.random() < 0.5
            ? gt(config, 'bot_replies.dice_coin_heads')
            : gt(config, 'bot_replies.dice_coin_tails');
        await reply(
          session,
          groupId,
          { text: gt(config, 'bot_replies.dice_coin_result', { outcome }) },
          rawMsg
        );
        return;
      }

      // 2. Subcommand: Pick / Choice
      const tokens = lowerArgs.split(/\s+/).filter(Boolean);
      if (
        tokens.length > 0 &&
        ['pick', 'choose', 'choice', 'auswahl', 'select'].includes(tokens[0])
      ) {
        const optRaw = argsStr.slice(tokens[0].length).trim();
        const options = optRaw.includes(',')
          ? optRaw
              .split(',')
              .map((s) => s.trim())
              .filter(Boolean)
          : optRaw
              .split(/\s+/)
              .map((s) => s.trim())
              .filter(Boolean);

        if (options.length < 2) {
          const prefix = config.commands?.prefix || '!';
          await reply(
            session,
            groupId,
            { text: gt(config, 'bot_replies.dice_pick_error', { prefix }) },
            rawMsg
          );
          return;
        }
        const picked = options[Math.floor(Math.random() * options.length)];
        await reply(
          session,
          groupId,
          { text: gt(config, 'bot_replies.dice_pick_result', { choice: picked }) },
          rawMsg
        );
        return;
      }

      // 3. Parse formula tokens and flags for group roll
      const allKeywords = new Set(['all', 'alle', '@all', 'group', 'gruppe']);
      const uniqueKeywords = new Set([
        'unique',
        'distinct',
        'nodup',
        'nodups',
        'nodupes',
        'reihenfolge',
        'order',
        'ohne-duplikate',
        'ohneduplikate',
        '-u',
        '--unique',
        'no-dup',
        'no-dups',
        'eindeutig',
      ]);

      let isAll = false;
      let isUnique = false;
      let formulaToken = null;

      for (const tok of tokens) {
        if (allKeywords.has(tok)) {
          isAll = true;
        } else if (uniqueKeywords.has(tok)) {
          isUnique = true;
        } else if (!formulaToken) {
          formulaToken = tok;
        }
      }

      const diceSymbols = { 1: '⚀', 2: '⚁', 3: '⚂', 4: '⚃', 5: '⚄', 6: '⚅' };

      // 4. Single User Roll
      if (!isAll) {
        if (!formulaToken) {
          formulaToken = lowerArgs || '1d6';
        }

        let count;
        let sides;

        if (/^\d+$/.test(formulaToken)) {
          count = 1;
          sides = parseInt(formulaToken, 10);
        } else {
          const match = formulaToken.match(/^(\d+)?(?:d|w)(\d+)$/);
          if (!match) {
            const val = Math.floor(Math.random() * 6) + 1;
            const sym = diceSymbols[val] || '';
            await reply(
              session,
              groupId,
              {
                text: gt(config, 'bot_replies.dice_result_single', {
                  formula: '1d6',
                  result: `${sym} *${val}*`,
                }),
              },
              rawMsg
            );
            return;
          }
          count = match[1] ? parseInt(match[1], 10) : 1;
          sides = parseInt(match[2], 10);
        }

        if (count < 1 || count > 20) {
          await reply(
            session,
            groupId,
            { text: gt(config, 'bot_replies.dice_count_error') },
            rawMsg
          );
          return;
        }
        if (sides < 2 || sides > 1000) {
          await reply(
            session,
            groupId,
            { text: gt(config, 'bot_replies.dice_sides_error') },
            rawMsg
          );
          return;
        }

        const rolls = Array.from({ length: count }, () => Math.floor(Math.random() * sides) + 1);
        const total = rolls.reduce((a, b) => a + b, 0);

        if (count === 1) {
          const sym = sides === 6 ? `${diceSymbols[rolls[0]] || ''} ` : '';
          await reply(
            session,
            groupId,
            {
              text: gt(config, 'bot_replies.dice_result_single', {
                formula: `1d${sides}`,
                result: `${sym}*${rolls[0]}*`,
              }),
            },
            rawMsg
          );
        } else {
          const rollsStr = rolls
            .map((r) => (sides === 6 ? `${diceSymbols[r] || ''} ${r}`.trim() : r))
            .join(' + ');
          await reply(
            session,
            groupId,
            {
              text: gt(config, 'bot_replies.dice_result_multi', {
                formula: `${count}d${sides}`,
                rolls: rollsStr,
                total,
              }),
            },
            rawMsg
          );
        }
        return;
      }

      // 5. Group Roll for All Members
      const isGroup = groupId && groupId.endsWith('@g.us');
      if (!isGroup) {
        await reply(
          session,
          groupId,
          { text: gt(config, 'bot_replies.dice_all_group_only') },
          rawMsg
        );
        return;
      }

      let count = 1;
      let sides = 6;
      if (formulaToken) {
        if (/^\d+$/.test(formulaToken)) {
          count = 1;
          sides = parseInt(formulaToken, 10);
        } else {
          const match = formulaToken.match(/^(\d+)?(?:d|w)(\d+)$/);
          if (match) {
            count = match[1] ? parseInt(match[1], 10) : 1;
            sides = parseInt(match[2], 10);
          }
        }
      }

      if (count < 1 || count > 20) {
        await reply(session, groupId, { text: gt(config, 'bot_replies.dice_count_error') }, rawMsg);
        return;
      }
      if (sides < 2 || sides > 1000) {
        await reply(session, groupId, { text: gt(config, 'bot_replies.dice_sides_error') }, rawMsg);
        return;
      }

      try {
        const groupMeta = await session.sock.groupMetadata(groupId);
        const botUserJid = session.sock?.user?.id ? normalizeJid(session.sock.user.id) : null;
        const botPn = session.stats?.my_number || (botUserJid ? botUserJid.split('@')[0] : null);

        const eligible = (groupMeta?.participants || []).filter((p) => {
          const pJid = p.id;
          const pNum = pJid.split('@')[0];
          return !(botUserJid && pJid === botUserJid) && !(botPn && pNum === botPn);
        });

        if (eligible.length === 0) {
          await reply(
            session,
            groupId,
            { text: gt(config, 'bot_replies.dice_all_no_members') },
            rawMsg
          );
          return;
        }

        const numMembers = eligible.length;
        const results = [];

        if (isUnique) {
          const actualSides = Math.max(sides, numMembers);
          // Shuffle array of numbers 1..actualSides
          const pool = Array.from({ length: actualSides }, (_, i) => i + 1);
          for (let i = pool.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [pool[i], pool[j]] = [pool[j], pool[i]];
          }
          for (let i = 0; i < numMembers; i++) {
            const val = pool[i];
            results.push({
              participant: eligible[i],
              total: val,
              rolls: [val],
              sides: actualSides,
            });
          }
        } else {
          for (const member of eligible) {
            const rolls = Array.from(
              { length: count },
              () => Math.floor(Math.random() * sides) + 1
            );
            const total = rolls.reduce((a, b) => a + b, 0);
            results.push({ participant: member, total, rolls, sides });
          }
        }

        results.sort((a, b) => b.total - a.total);

        const medals = { 1: '🥇', 2: '🥈', 3: '🥉' };
        const lines = [];

        if (isUnique) {
          lines.push(
            gt(config, 'bot_replies.dice_group_header_unique', {
              sides: results[0]?.sides || sides,
              members: numMembers,
            })
          );
        } else {
          const formulaDesc = count > 1 ? `${count}d${sides}` : `1d${sides}`;
          lines.push(
            gt(config, 'bot_replies.dice_group_header', {
              formula: formulaDesc,
              members: numMembers,
            })
          );
        }

        const mentions = [];
        results.forEach((item, idx) => {
          const rank = idx + 1;
          const medal = medals[rank] || `*${rank}.*`;
          const pJid = item.participant.id;
          mentions.push(pJid);
          const pNum = pJid.split('@')[0];
          const cachedName =
            session.contactCache?.get(pJid)?.name ||
            session.contactCache?.get(`${pNum}@s.whatsapp.net`)?.name;
          const displayName = cachedName ? `${cachedName} (@${pNum})` : `@${pNum}`;

          if (count === 1) {
            const sym = item.sides === 6 ? `${diceSymbols[item.total] || '🎲'} ` : '🎲 ';
            lines.push(`${medal} *${displayName}*: ${sym}*${item.total}*`);
          } else {
            const rollsStr = item.rolls.join(' + ');
            lines.push(`${medal} *${displayName}*: 🎲 *${item.total}* _(${rollsStr})_`);
          }
        });

        await reply(session, groupId, { text: lines.join('\n'), mentions }, rawMsg);
      } catch (err) {
        await reply(
          session,
          groupId,
          { text: gt(config, 'bot_replies.dice_group_error', { error: err.message }) },
          rawMsg
        );
      }
    },
    {
      adminOnly: false,
      aliases: ['dice', 'wuerfel'],
      help: 'Roll dice, flip a coin, or pick random options',
    }
  );

  registry.register(
    'coin',
    async (session, groupId, userId, args, config, isAdminUser, rawMsg) => {
      const outcome =
        Math.random() < 0.5
          ? gt(config, 'bot_replies.dice_coin_heads')
          : gt(config, 'bot_replies.dice_coin_tails');
      await reply(
        session,
        groupId,
        { text: gt(config, 'bot_replies.dice_coin_result', { outcome }) },
        rawMsg
      );
    },
    {
      adminOnly: false,
      aliases: ['coinflip', 'münze', 'muenze', 'flip'],
      help: 'Flip a coin (Heads or Tails 🪙)',
    }
  );
}
