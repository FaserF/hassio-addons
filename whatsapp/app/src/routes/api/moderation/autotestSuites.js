export const SUBTEST_MAP = {
  diagnostics: '1_diagnostic',
  addressing: '2_addressing',
  custom_cmds: '3_custom_commands',
  locks: '4_content_locks',
  blacklist: '5_filters',
  spam_links: '6_invite_platforms',
  warnings: '7_warnings',
  captcha: '8_welcome_captcha',
  antiraid: '9_antiraid_flood',
  federation: '10_federation',
  ai: '11_ai_intelligence',
  bot_antispam: '12_outbound_rate_limiter',
};

/**
 * Define All 12 Moderation Verification Test Suites.
 */
export function buildAutoTestSuites(prefix) {
  return [
    {
      id: '1_diagnostic',
      category: '1. Diagnostic Commands',
      tests: [
        { name: '!rules', command: `${prefix}rules`, cmdName: 'rules', args: [] },
        { name: '!help', command: `${prefix}help`, cmdName: 'help', args: [] },
        { name: '!info', command: `${prefix}info`, cmdName: 'info', args: [] },
        { name: '!adminlist', command: `${prefix}adminlist`, cmdName: 'adminlist', args: [] },
        { name: '!locks', command: `${prefix}locks`, cmdName: 'locks', args: [] },
        { name: '!warns', command: `${prefix}warns`, cmdName: 'warns', args: [] },
      ],
    },
    {
      id: '2_addressing',
      category: '2. User Addressing & Fallback Resolution',
      tests: [
        {
          name: 'Mention (@user)',
          type: 'addressing',
          sub: 'mention',
          target: '12345678901@s.whatsapp.net',
        },
        {
          name: 'Quoted Message',
          type: 'addressing',
          sub: 'quoted',
          target: '98765432109@s.whatsapp.net',
        },
        {
          name: 'Raw Phone Number (+12345678901)',
          type: 'addressing',
          sub: 'phone',
          target: '+12345678901',
        },
        {
          name: 'Direct JID / LID String',
          type: 'addressing',
          sub: 'jid',
          target: '100000000000000@lid',
          action: 'ban',
          reason: 'Repeated spam',
          timestamp: Date.now() - 3600000,
        },
        {
          name: 'Canonical & Display Name Fallback',
          type: 'addressing',
          sub: 'canonical',
          target: '100000000000000@lid',
        },
      ],
    },
    {
      id: '3_custom_commands',
      category: '3. Custom Command Handlers',
      tests: [
        {
          name: 'Auto Reply (Text Template)',
          type: 'custom_cmd',
          sub: 'text',
          trigger: '!autotest_reply',
          response: 'Hello {user}, welcome to {group}!',
        },
        {
          name: 'Webhook / Home Assistant Trigger',
          type: 'custom_cmd',
          sub: 'webhook',
          trigger: '!autotest_ha',
          url: 'http://localhost:8123/api/webhook/test',
        },
        {
          name: 'Alias Forwarding Handler',
          type: 'custom_cmd',
          sub: 'alias',
          trigger: '#regeln',
          targetCmd: 'rules',
        },
      ],
    },
    {
      id: '4_content_locks',
      category: '4. Content Locks (12 Types)',
      tests: [
        {
          name: 'URL Lock',
          type: 'lock',
          lockKey: 'url',
          payload: 'Check https://example.com',
        },
        {
          name: 'Invite Link Lock',
          type: 'lock',
          lockKey: 'invite',
          payload: 'https://chat.whatsapp.com/Gk123456789',
        },
        { name: 'Poll Lock', type: 'lock', lockKey: 'poll', payload: { pollMessage: {} } },
        {
          name: 'Location Lock',
          type: 'lock',
          lockKey: 'location',
          payload: { locationMessage: {} },
        },
        {
          name: 'Sticker Lock',
          type: 'lock',
          lockKey: 'sticker',
          payload: { stickerMessage: {} },
        },
        {
          name: 'Contact VCard Lock',
          type: 'lock',
          lockKey: 'contact',
          payload: { contactMessage: {} },
        },
        { name: 'Image Lock', type: 'lock', lockKey: 'image', payload: { imageMessage: {} } },
        { name: 'Video Lock', type: 'lock', lockKey: 'video', payload: { videoMessage: {} } },
        { name: 'Audio Lock', type: 'lock', lockKey: 'audio', payload: { audioMessage: {} } },
        {
          name: 'Document Lock',
          type: 'lock',
          lockKey: 'doc',
          payload: { documentMessage: {} },
        },
        {
          name: 'Forwarded Msg Lock',
          type: 'lock',
          lockKey: 'forwarded',
          payload: { contextInfo: { isForwarded: true } },
        },
        {
          name: 'RTL Override Lock',
          type: 'lock',
          lockKey: 'rtl',
          payload: 'Hidden text \u202E reverse text',
        },
      ],
    },
    {
      id: '5_filters',
      category: '5. Blacklist & Regex Word Filters',
      tests: [
        {
          name: 'Exact Word Blacklist Match',
          type: 'filter',
          sub: 'blacklist',
          text: 'This contains forbidden_test_word in text',
          word: 'forbidden_test_word',
        },
        {
          name: 'Regex Word Pattern Filter',
          type: 'filter',
          sub: 'regex',
          text: 'Spam text with badpattern99 included',
          pattern: 'badpattern\\d+',
          flags: 'i',
        },
        {
          name: 'Clean Text Filter Pass',
          type: 'filter',
          sub: 'clean',
          text: 'This is a clean and harmless message',
        },
      ],
    },
    {
      id: '6_invite_platforms',
      category: '6. Spam Invite Link Platform Detection',
      tests: [
        {
          name: 'WhatsApp Platform Link',
          type: 'invite_platform',
          platform: 'whatsapp',
          url: 'https://chat.whatsapp.com/AbCdEf123456',
        },
        {
          name: 'Telegram Platform Link',
          type: 'invite_platform',
          platform: 'telegram',
          url: 'https://t.me/joinchat/AbCdEf123456',
        },
        {
          name: 'Signal Platform Link',
          type: 'invite_platform',
          platform: 'signal',
          url: 'https://signal.group/#AbCdEf123456',
        },
        {
          name: 'Instagram Platform Link',
          type: 'invite_platform',
          platform: 'instagram',
          url: 'https://instagram.com/j/AbCdEf123456',
        },
        {
          name: 'Discord Platform Link',
          type: 'invite_platform',
          platform: 'discord',
          url: 'https://discord.gg/AbCdEf123456',
        },
        {
          name: 'Other Platform Link (Line/Viber/Matrix)',
          type: 'invite_platform',
          platform: 'other',
          url: 'https://line.me/ti/g/AbCdEf123456',
        },
      ],
    },
    {
      id: '7_warnings',
      category: '7. Warnings System & Decay',
      tests: [
        { name: 'Issue User Warning', type: 'warning', sub: 'issue', user: '491700000001' },
        {
          name: 'Threshold Penalty Action Check',
          type: 'warning',
          sub: 'threshold',
          user: '491700000001',
          maxWarns: 3,
        },
        {
          name: 'Warning Decay Timer Calculation',
          type: 'warning',
          sub: 'decay',
          user: '491700000001',
          decayHours: 24,
        },
        { name: 'Clear User Warnings', type: 'warning', sub: 'clear', user: '491700000001' },
      ],
    },
    {
      id: '8_welcome_captcha',
      category: '8. Welcome Greetings & Captcha System',
      tests: [
        {
          name: 'Welcome Greeting Template Formatting',
          type: 'welcome_captcha',
          sub: 'welcome_template',
          template: 'Welcome {user} to {group}!',
        },
        {
          name: 'Captcha Code Mode Generation',
          type: 'welcome_captcha',
          sub: 'captcha_code',
        },
        {
          name: 'Captcha Math Mode Evaluation',
          type: 'welcome_captcha',
          sub: 'captcha_math',
        },
        {
          name: 'Captcha Target Routing (DM vs Group)',
          type: 'welcome_captcha',
          sub: 'captcha_target',
        },
      ],
    },
    {
      id: '9_antiraid_flood',
      category: '9. Anti-Raid & Flood Protection',
      tests: [
        {
          name: 'Anti-Raid Join Frequency Lockdown',
          type: 'rate_protection',
          sub: 'antiraid',
          burstCount: 5,
          windowSec: 10,
        },
        {
          name: 'Flood Protection Message Rate Limit',
          type: 'rate_protection',
          sub: 'antiflood',
          burstCount: 6,
          windowSec: 5,
        },
      ],
    },
    {
      id: '10_federation',
      category: '10. Global Ban Federation Sync',
      tests: [
        {
          name: 'Global Ban (!fban) Execution',
          type: 'federation',
          sub: 'fban',
          user: '491700000002',
          reason: 'Auto-test fed ban',
        },
        {
          name: 'Federation Blacklist Sync Verification',
          type: 'federation',
          sub: 'sync',
          user: '491700000002',
        },
        {
          name: 'Global Unban (!unfban) Removal',
          type: 'federation',
          sub: 'unfban',
          user: '491700000002',
        },
      ],
    },
    {
      id: '11_ai_intelligence',
      category: '11. Gemini AI Assistance & Sentiment',
      tests: [
        {
          name: 'AI FAQ Auto-Reply Matcher',
          type: 'ai',
          sub: 'faq',
          query: 'What are the group rules?',
        },
        {
          name: 'AI Sentiment & Toxicity Moderation Check',
          type: 'ai',
          sub: 'sentiment',
          sampleText: 'This is a test message for AI toxicity evaluation',
        },
        {
          name: 'AI Assistant Prompt Response Generation',
          type: 'ai',
          sub: 'assistant',
          query: 'Help me summarize group guidelines',
        },
      ],
    },
    {
      id: '12_outbound_rate_limiter',
      category: '12. Outbound Bot Anti-Spam Rate Limiter',
      tests: [
        {
          name: 'Outbound Burst Message Rate Limiter (5 msgs in 5s)',
          type: 'outbound_limiter',
          sub: 'burst',
          msgCount: 5,
          windowSec: 5,
        },
        {
          name: 'Formula Mute Duration Calculation',
          type: 'outbound_limiter',
          sub: 'formula_mute',
          baseMuteSec: 300,
          violations: 2,
        },
      ],
    },
  ];
}
