import fs from 'node:fs';
import path from 'node:path';
import { t } from '../../src/locales/loader.js';
import { getAllKeys } from './locale-checks.js';

const BOT_REPLY_REQUIRED_KEYS = [
  'bot_replies.muted',
  'bot_replies.banned_dm',
  'bot_replies.cannot_action_admin',
  'bot_replies.kick_ban_done',
  'bot_replies.user_not_member',
  'bot_replies.action_rate_limited',
  'bot_replies.action_failed',
  'bot_replies.warning_issued',
  'bot_replies.moderation_bypassed_whitelist',
  'bot_replies.moderation_bypassed_admin',
  'bot_replies.federation_deleted',
  'bot_replies.captcha_verified_dm',
  'bot_replies.captcha_verified_group',
  'bot_replies.content_lock_deleted',
  'bot_replies.antispam_link_deleted',
  'bot_replies.blacklist_deleted',
  'bot_replies.ai_guard_deleted',
  'bot_replies.group_rules',
  'bot_replies.ai_assistant',
  'bot_replies.ai_harmful_deleted',
  'bot_replies.captcha_verified_via_dm',
  'bot_replies.anti_raid_activated',
  'bot_replies.join_ban_enforced_dm',
  'bot_replies.join_ban_enforced_group',
  'bot_replies.captcha_timeout',
  'bot_replies.faq_hint',
  'bot_replies.warning_max_reached',
  'bot_replies.welcome_group_info',
  'bot_replies.user_info',
  'bot_replies.user_id',
  'bot_replies.warnings',
  'bot_replies.captcha_verified',
  'bot_replies.approved_whitelist',
  'bot_replies.info_muted',
  'bot_replies.warning_history',
  'bot_replies.yes',
  'bot_replies.no',
  'bot_replies.rules_updated',
  'bot_replies.welcome_updated',
  'bot_replies.goodbye_updated',
  'bot_replies.usage_setrules',
  'bot_replies.usage_setwelcome',
  'bot_replies.usage_setgoodbye',
  'bot_replies.promoted_users',
  'bot_replies.demoted_users',
  'bot_replies.cannot_promote_self',
  'bot_replies.cannot_demote_self',
  'bot_replies.cannot_action_bot',
  'bot_replies.promote_mention_required',
  'bot_replies.demote_mention_required',
  'bot_replies.promote_failed',
  'bot_replies.demote_failed',
  'bot_replies.cannot_report_self',
  'bot_replies.cannot_report_bot',
  'bot_replies.report_notice',
  'bot_replies.report_dm',
  'bot_replies.approve_mention_required',
  'bot_replies.approved_users',
  'bot_replies.unapprove_mention_required',
  'bot_replies.unapproved_users',
  'bot_replies.current_welcome',
  'bot_replies.current_goodbye',
  'bot_replies.usage_save',
  'bot_replies.note_saved',
  'bot_replies.usage_get',
  'bot_replies.note_not_found',
  'bot_replies.no_notes',
  'bot_replies.notes_list',
  'bot_replies.usage_filter',
  'bot_replies.filter_text_required',
  'bot_replies.filter_added',
  'bot_replies.usage_stop',
  'bot_replies.filter_stopped',
  'bot_replies.filter_not_found',
  'bot_replies.no_filters',
  'bot_replies.filters_list',
  'bot_replies.pong',
  'bot_replies.id_info',
  'bot_replies.no_rules_configured',
  'bot_replies.warn_mention_required',
  'bot_replies.cannot_warn_self',
  'bot_replies.cannot_warn_admin',
  'bot_replies.unwarn_mention_required',
  'bot_replies.warnings_cleared',
  'bot_replies.user_no_warnings',
  'bot_replies.warns_mention_required',
  'bot_replies.user_warnings_list',
  'bot_replies.user_zero_warnings',
  'bot_replies.kick_mention_required',
  'bot_replies.cannot_kick_self',
  'bot_replies.cannot_kick_bot',
  'bot_replies.ban_mention_required',
  'bot_replies.cannot_ban_self',
  'bot_replies.cannot_ban_bot',
  'bot_replies.unban_mention_required',
  'bot_replies.unbanned_user',
  'bot_replies.user_not_banned',
  'bot_replies.unkick_mention_required',
  'bot_replies.kick_log_cleared',
  'bot_replies.usage_lock',
  'bot_replies.type_locked',
  'bot_replies.unknown_lock_type',
  'bot_replies.usage_unlock',
  'bot_replies.type_unlocked',
  'bot_replies.no_locks',
  'bot_replies.all_locks_disabled',
  'bot_replies.active_locks',
];

export async function runBotRepliesAndSourceChecks({ testsDir, assertTest, localesMap, enDict }) {
  // Test 9: bot_replies namespace completeness — ensures all group bot reply keys exist in all locales
  const enKeysForBotReplies = new Set(getAllKeys(enDict));
  const missingBotReplyKeys = BOT_REPLY_REQUIRED_KEYS.filter((k) => !enKeysForBotReplies.has(k));
  assertTest(
    missingBotReplyKeys.length === 0,
    `bot_replies namespace: all ${BOT_REPLY_REQUIRED_KEYS.length} required keys present in [en] (missing: ${missingBotReplyKeys.length > 0 ? missingBotReplyKeys.join(', ') : 'none'})`
  );
  for (const [code, dict] of localesMap.entries()) {
    if (code === 'en') continue;
    const langKeysSet = new Set(getAllKeys(dict));
    const missingInLang = BOT_REPLY_REQUIRED_KEYS.filter((k) => !langKeysSet.has(k));
    assertTest(
      missingInLang.length === 0,
      `bot_replies namespace: all required keys present in [${code}] (missing: ${missingInLang.length > 0 ? missingInLang.join(', ') : 'none'})`
    );
  }

  // Test 10: engine.js groupId extraction — ensures event.from is used for group messages (not event.sender)
  const enginePath = path.resolve(testsDir, '../src/whatsapp/moderation/engine.js');
  if (fs.existsSync(enginePath)) {
    const engineDir = path.resolve(testsDir, '../src/whatsapp/moderation/engine');
    let allEngineContent = fs.readFileSync(enginePath, 'utf8');
    if (fs.existsSync(engineDir)) {
      const files = fs.readdirSync(engineDir).filter((f) => f.endsWith('.js'));
      for (const f of files) {
        allEngineContent += '\n' + fs.readFileSync(path.join(engineDir, f), 'utf8');
      }
    }

    const usesEventFrom = /groupId\s*=\s*isGroup\s*\?\s*\(?\s*event\.from/.test(allEngineContent);
    assertTest(
      usesEventFrom,
      'engine.js: groupId uses event.from for group messages (not event.sender) — prevents blacklist/FAQ skip bug'
    );
    const doesNotUseRawSender = !/const groupId\s*=\s*event\.sender\s*;/.test(allEngineContent);
    assertTest(
      doesNotUseRawSender,
      'engine.js: groupId is NOT assigned directly from event.sender (regression guard)'
    );

    // Test 11: engine.js bot reply localization — ensures gt() helper is used, not hardcoded English reply strings
    // Must import t() from locales
    const importsT = /import\s*\{[^}]*\bt\b[^}]*\}\s*from\s*['"].*locales\/loader\.js['"]/.test(
      allEngineContent
    );
    assertTest(importsT, 'engine.js: imports t() from locales/loader.js for bot reply translation');
    // Must define the gt() helper
    const definesGt = /function gt\s*\(/.test(allEngineContent);
    assertTest(definesGt, 'engine.js: defines gt(config, key, params) translation helper');
    // Must NOT contain hardcoded English ban/blacklist/warning phrases in reply strings
    const hardcodedPhrases = [
      'Banned from Group',
      'Blacklist:* Message from',
      'Warning Issued to',
      'Anti-Spam Link:* Invite link',
      'Content Lock:* Message from',
      'ANTI-RAID SHIELD ACTIVATED',
      'FAQ Hint / Automated Help',
    ];
    const hardcodedInReplies = hardcodedPhrases.filter((phrase) =>
      allEngineContent.includes(phrase)
    );
    assertTest(
      hardcodedInReplies.length === 0,
      `engine.js: no hardcoded English bot-reply phrases found (found: ${hardcodedInReplies.length > 0 ? hardcodedInReplies.join(', ') : 'none'})`
    );
  }

  // Test 12: commands.js bot reply localization — ensures t() and gt() helpers are used
  const commandsPath = path.resolve(testsDir, '../src/whatsapp/moderation/commands.js');
  if (fs.existsSync(commandsPath)) {
    const commandsDir = path.resolve(testsDir, '../src/whatsapp/moderation/commands');
    let allCommandsContent = fs.readFileSync(commandsPath, 'utf8');
    if (fs.existsSync(commandsDir)) {
      const files = fs.readdirSync(commandsDir).filter((f) => f.endsWith('.js'));
      for (const f of files) {
        allCommandsContent += '\n' + fs.readFileSync(path.join(commandsDir, f), 'utf8');
      }
    }

    const importsT =
      /import\s*\{[^}]*(?:\bt\b|\bgt\b)[^}]*\}\s*from\s*['"].*locales\/loader\.js['"]/.test(
        allCommandsContent
      ) ||
      /import\s*\{[^}]*\bgt\b[^}]*\}\s*from\s*['"].*translations\.js['"]/.test(allCommandsContent);
    assertTest(
      importsT,
      'commands.js: imports t() from locales/loader.js for command response translation'
    );
    const definesGt =
      /function gt\s*\(/.test(allCommandsContent) || /gt\(/.test(allCommandsContent);
    assertTest(definesGt, 'commands.js: defines gt(config, key, params) translation helper');
    const usesGtForInfo =
      /bot_replies\.user_info/.test(allCommandsContent) &&
      /bot_replies\.user_id/.test(allCommandsContent);
    assertTest(usesGtForInfo, 'commands.js: uses gt() and bot_replies keys for !info command');
  }

  // Test 12b: CI assertion - 100% of registered commands must have localized descriptions in all locales
  const { registry } = await import('../../src/whatsapp/moderation/commands.js');
  const allRegisteredCmds = registry.getAllCommandNames();
  assertTest(
    allRegisteredCmds.length >= 15,
    `CommandRegistry has all commands registered (found: ${allRegisteredCmds.length})`
  );

  for (const [langCode] of localesMap.entries()) {
    const missingCmdDescs = [];
    for (const cmd of allRegisteredCmds) {
      const key = `bot_replies.cmd_${cmd}_desc`;
      const translated = t(langCode, key);
      if (!translated || translated === key) {
        missingCmdDescs.push(`!${cmd} (${key})`);
      }
    }
    assertTest(
      missingCmdDescs.length === 0,
      `All registered commands have localized help descriptions in [${langCode}] (missing: ${missingCmdDescs.length > 0 ? missingCmdDescs.join(', ') : 'none'})`
    );
  }

  // Test 13: Technical German terms translations verification
  assertTest(
    t('de', 'dashboard.hard_reset') === 'Zurücksetzen',
    'German translation for hard_reset is "Zurücksetzen"'
  );
  assertTest(
    t('de', 'dashboard.reset_confirm_title') === 'Vollständiges Zurücksetzen & Abmelden?',
    'German translation for reset_confirm_title is "Vollständiges Zurücksetzen & Abmelden?"'
  );
  assertTest(
    t('de', 'dashboard.hard_reset_title') === 'Vollständiges Zurücksetzen / Abmelden',
    'German translation for hard_reset_title is "Vollständiges Zurücksetzen / Abmelden"'
  );
  assertTest(
    t('de', 'dashboard.standalone') === 'Eigenständiger Modus',
    'German translation for standalone is "Eigenständiger Modus"'
  );
  assertTest(
    t('de', 'nav.telegram') === 'Telegram-Brücke',
    'German translation for telegram is "Telegram-Brücke"'
  );
  assertTest(
    t('de', 'moderation.dest_private_join') === 'Direktnachricht (DM) an beitretenden Benutzer',
    'German translation for dest_private_join uses "Direktnachricht (DM)"'
  );
  assertTest(
    t('de', 'moderation.dest_private_leave') === 'Direktnachricht (DM) an verlassenden Benutzer',
    'German translation for dest_private_leave uses "Direktnachricht (DM)"'
  );
  assertTest(
    t('de', 'moderation.captcha_dest_private') === 'Direktnachricht (DM)',
    'German translation for captcha_dest_private uses "Direktnachricht (DM)"'
  );

  // Test 14: Zero un-translated HTML view text assertion
  const viewsDir = path.resolve(testsDir, '../src/routes/ui/views');
  let untranslatedHtmlElements = [];
  if (fs.existsSync(viewsDir)) {
    const viewFiles = fs.readdirSync(viewsDir).filter((f) => f.endsWith('.js'));
    for (const f of viewFiles) {
      let content = fs.readFileSync(path.join(viewsDir, f), 'utf8');

      // Strip elements that have data-i18n attributes (including their inner HTML)
      content = content.replace(
        /<([a-z1-6]+)(?:\s+[^>]*?)?\bdata-i18n(?:-placeholder|-title)?=["'][^"']+["'][^>]*>[\s\S]*?<\/\1>/gi,
        ''
      );

      const leafTagRegex = /<([a-z1-6]+)(?:\s+[^>]*?)?>([^<]+)<\/\1>/gi;
      let match;
      while ((match = leafTagRegex.exec(content)) !== null) {
        const tagName = match[1].toLowerCase();
        const innerText = match[2].trim();

        if (['style', 'script', 'code', 'pre', 'svg', 'option'].includes(tagName)) continue;
        if (innerText.includes('${')) continue;
        if (/^&(?:times|bull|middot|nbsp|amp|lt|gt);$/i.test(innerText)) continue;
        if (/^[smhpx%\d]+$/i.test(innerText)) continue;
        if (!/[a-zA-Z]{2,}/.test(innerText)) continue;

        untranslatedHtmlElements.push(`${f}: <${tagName}>${innerText}</${tagName}>`);
      }
    }
  }

  assertTest(
    untranslatedHtmlElements.length === 0,
    `Automated HTML View Scanner: zero un-translated HTML text elements in views (found: ${untranslatedHtmlElements.length > 0 ? untranslatedHtmlElements.join('; ') : 'none'})`
  );

  // Test 15: German Informal "Du" Form Consistency Assertion
  const deJsonPath = path.resolve(testsDir, '../src/locales/de.json');
  const deJsonContent = fs.readFileSync(deJsonPath, 'utf8');
  const deLines = deJsonContent.split('\n');

  const formalPronounRegex = /\b(Sie|Ihnen|Ihr|Ihre|Ihren|Ihrem|Ihres)\b/;
  const formalImperativeRegex = /\b[a-zA-ZäöüÄÖÜß]+en\s+Sie\s+/;

  let formalViolations = [];
  deLines.forEach((line, idx) => {
    if (formalPronounRegex.test(line) || formalImperativeRegex.test(line) || /\sSie\s/.test(line)) {
      formalViolations.push(`line ${idx + 1}: ${line.trim()}`);
    }
  });

  assertTest(
    formalViolations.length === 0,
    `100% of German translations consistently use informal 'Du' form (formal violations found: ${formalViolations.length > 0 ? formalViolations.join('; ') : 'none'})`
  );
}
