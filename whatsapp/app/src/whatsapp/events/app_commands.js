import fs from 'fs';
import path from 'path';
import { logger } from '../../logger.js';
import { ADDON_VERSION, INTEGRATION_VERSION, BAILEYS_VERSION } from '../../config.js';
import { fetchHAVersions } from '../../ha.js';
import { formatDuration } from '../../utils/format.js';
import { maskData } from '../../utils/security.js';
import { reply, runDiagnostic } from '../actions.js';
import { addLog, sessions, getAuthDir } from '../../session.js';

export async function handleHaAppCommands({
  session,
  msg,
  text,
  isGroup,
  isGroupAdmin,
  isAdminUser,
  personJid,
  senderJid,
  event,
}) {
        if (text && typeof text === 'string') {
          const body = text
            .trim()
            .replace(/^['"`\s]+|['"`\s]+$/g, '')
            .toLowerCase();
          if (body.startsWith('ha-app-')) {
            // Guard: in groups, only group admins can execute ha-app control commands
            if (isGroup && !isGroupAdmin && !msg?.key?.fromMe) {
              return event;
            }
            if (body === 'ha-app-ping') {
              await reply(session, senderJid, { text: 'Pong! 🏓' });
            } else if (body === 'ha-app-getid') {
              await reply(session, senderJid, { text: `Chat ID: \`${senderJid}\`` });
            } else if (isAdminUser && (body === 'ha-app-diag' || body === 'ha-app-diagnose')) {
              await runDiagnostic(session, senderJid, addLog);
            } else if (isAdminUser && body === 'ha-app-status') {
              const now = Date.now();
              const requests = session.statusRateLimit.get(personJid) || [];
              const recentRequests = requests.filter((t) => now - t < 60000);
              if (recentRequests.length >= 3) {
                logger.warn(
                  { personJid: maskData(personJid), sessionId: session.id },
                  'Rate limit hit for status command'
                );
                return await reply(session, senderJid, {
                  text: '⏳ *Rate Limit:* Please wait a minute before requesting status again.',
                });
              }
              recentRequests.push(now);
              session.statusRateLimit.set(personJid, recentRequests);

              const haInfo = await fetchHAVersions();
              const statusText =
                `📊 *WhatsApp Integration Status*\n\n` +
                `• *HA App Version:* ${ADDON_VERSION} (https://github.com/FaserF/hassio-addons)\n` +
                `• *Integration Version:* ${INTEGRATION_VERSION} (https://github.com/FaserF/ha-whatsapp)\n` +
                `• *Baileys Version:* ${BAILEYS_VERSION}\n` +
                `• *HA Core:* ${haInfo.core}\n` +
                `• *HA OS:* ${haInfo.os || 'Unknown'}\n` +
                `• *HA Safe Mode:* ${haInfo.safe_mode ? '⚠️ Yes' : 'No'}\n` +
                `• *Uptime:* ${formatDuration(Date.now() - session.stats.start_time)}\n` +
                `• *Session:* ${session.id}\n` +
                `• *Connected:* ${session.isConnected ? '✅' : '❌'}\n\n` +
                `*Message Statistics:*\n` +
                `• *Sent:* ${session.stats.sent || 0}\n` +
                `• *Received:* ${session.stats.received || 0}\n` +
                `• *Failed:* ${session.stats.failed || 0}\n\n` +
                `📑 *Support:*\n` +
                `• *Docs:* https://faserf.github.io/ha-whatsapp/\n` +
                `• *Issues:* https://github.com/FaserF/ha-whatsapp/issues`;
              await reply(session, senderJid, { text: statusText });
            } else if (isAdminUser && body === 'ha-app-restart') {
              await reply(session, senderJid, {
                text: '🔄 *Restarting...*\nThe connection will be reset in 2 seconds.',
              });
              addLog(session, `Admin ${maskData(personJid)} requested restart`, 'warning');
              setTimeout(() => {
                session.sock.end(new Error('Admin requested restart'));
              }, 2000);
            } else if (isAdminUser && body === 'ha-app-logs') {
              const logs = session.connectionLogs.slice(0, 10);
              if (logs.length === 0) {
                await reply(session, senderJid, { text: '📜 *Logs:* No events recorded yet.' });
              } else {
                const logText = logs
                  .map((l) => `[${l.timestamp}] ${l.msg}`)
                  .reverse()
                  .join('\n');
                await reply(session, senderJid, {
                  text: `📜 *Recent Connection Events:*\n\n${logText}`,
                });
              }
            } else if (isAdminUser && (body === 'ha-app-errors' || body === 'ha-app-issues')) {
              const haInfo = await fetchHAVersions();
              const errors = [];
              const warnings = [];

              for (const [id, s] of sessions.entries()) {
                const authDir = getAuthDir(id);
                const hasCreds = fs.existsSync(path.join(authDir, 'creds.json'));
                if (!s.isConnected && (hasCreds || s.sock || s.reconnectAttempts > 0)) {
                  const reason =
                    s.stats?.last_disconnect_reason || s.disconnectReason || 'Disconnected';
                  errors.push(`• *Session ${id}:* Disconnected (${reason})`);
                }
                if (s.passkeyDetected && hasCreds) {
                  errors.push(`• *Session ${id}:* Passkey restriction detected on phone`);
                }
              }

              if (haInfo.core === 'Unknown') {
                errors.push('• *Home Assistant Core:* Unreachable / Offline');
              }
              if (haInfo.safe_mode) {
                warnings.push('• *Home Assistant Core:* Booted in SAFE MODE');
              }

              if (session.stats.failed > 0) {
                const lastReason = session.stats.last_error_reason
                  ? ` (${session.stats.last_error_reason})`
                  : '';
                warnings.push(
                  `• *Failed Messages:* ${session.stats.failed} send failure(s) recorded${lastReason}`
                );
              }

              const logErrors = (session.connectionLogs || [])
                .filter((l) => l.type === 'error' || l.type === 'warning')
                .slice(0, 3);

              if (errors.length === 0 && warnings.length === 0 && logErrors.length === 0) {
                await reply(session, senderJid, {
                  text: '🟢 *System Health: 100% OK*\n\nNo active errors or warnings detected across Addon and Integration.',
                });
              } else {
                let report = '🚨 *WhatsApp System Diagnostic & Error Report*\n\n';
                if (errors.length > 0) {
                  report += `🔴 *Errors (${errors.length}):*\n` + errors.join('\n') + '\n\n';
                }
                if (warnings.length > 0) {
                  report += `⚠️ *Warnings (${warnings.length}):*\n` + warnings.join('\n') + '\n\n';
                }
                if (logErrors.length > 0) {
                  report +=
                    `📜 *Recent Warning Logs:*\n` +
                    logErrors.map((l) => `• \`[${l.timestamp}]\` ${l.msg}`).join('\n') +
                    '\n\n';
                }
                report +=
                  '💡 *Tip:* Use `ha-app-restart` to attempt reconnection or `ha-app-logs` for details.';
                await reply(session, senderJid, { text: report });
              }
            } else if (body.startsWith('ha-app-stats')) {
              const range = body.replace('ha-app-stats', '').trim() || 'all-time';
              const statsText =
                `📈 *Message Statistics (${range})*\n\n` +
                `• Sent: ${session.stats.sent}\n` +
                `• Received: ${session.stats.received}\n` +
                `• Failed: ${session.stats.failed}\n\n` +
                '_(Note: Hourly/Daily filtering is currently being calculated based on current session life)_';
              await reply(session, senderJid, { text: statsText });
            } else if (body === 'ha-app-help') {
              const helpText =
                `📖 *WhatsApp Bridge Help*\n\n` +
                `*General Commands:*\n` +
                `• \`ha-app-ping\`: Check if bot is alive\n` +
                `• \`ha-app-getid\`: Get current chat ID\n` +
                `• \`ha-app-status\`: Get system status\n` +
                `• \`ha-app-stats\`: Get message statistics\n\n` +
                `*Group Management Commands:*\n` +
                `Enable commands in the Addon UI and use \`!help\` (or your configured prefix) in a group for moderation commands.\n\n` +
                (isAdminUser
                  ? `*Admin Commands:*\n• \`ha-app-errors\`: Show filtered errors & warnings\n• \`ha-app-diag\`: Run diagnostics\n• \`ha-app-restart\`: Restart connection\n• \`ha-app-logs\`: View recent logs\n`
                  : '');
              await reply(session, senderJid, { text: helpText });
            } else if (isAdminUser) {
              await reply(session, senderJid, {
                text: `❓ *Unknown Command: ${body}*\n\nSend \`ha-app-help\` to see a list of all available control commands.`,
              });
            } else if (!isAdminUser && !session.unauthorizedWarned.has(personJid)) {
              session.unauthorizedWarned.add(personJid);
              await reply(session, senderJid, {
                text: '⚠️ *Unauthorized:* Access to control commands is restricted to administrators.',
              });
            }
          }
        }
  return event;
}
