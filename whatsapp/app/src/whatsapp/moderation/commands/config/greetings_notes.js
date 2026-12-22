import { loadModerationStore, getGroupModerationConfig, saveModerationStore } from '../../store.js';
import { reply } from '../../../actions.js';
import { gt } from '../../engine/translations.js';

export function registerGreetingsNotesCommands(registry) {
  registry.register(
    'setwelcome',
    async (session, groupId, userId, args, config, _isAdmin, rawMsg) => {
      const text = args.join(' ');
      if (!text) {
        await reply(
          session,
          groupId,
          {
            text: gt(config, 'bot_replies.cmd_setwelcome_usage', {
              prefix: config.commands.prefix,
            }),
          },
          rawMsg
        );
        return;
      }
      const store = loadModerationStore();
      const c = store.groups[groupId] || getGroupModerationConfig(groupId);
      if (!c.greetings) c.greetings = {};
      c.greetings.welcome_text = text;
      c.greetings.welcome_message = text;
      c.greetings.welcome_enabled = true;
      saveModerationStore(store);
      await reply(
        session,
        groupId,
        { text: gt(config, 'bot_replies.welcome_updated_success') },
        rawMsg
      );
    },
    { adminOnly: true, help: 'Set the welcome message' }
  );

  registry.register(
    'welcome',
    async (session, groupId, userId, args, config, _isAdmin, rawMsg) => {
      const text =
        config.greetings?.welcome_text ||
        config.greetings?.welcome_message ||
        gt(config, 'bot_replies.welcome_template_default');
      await reply(
        session,
        groupId,
        { text: gt(config, 'bot_replies.current_welcome_msg', { text }) },
        rawMsg
      );
    },
    { adminOnly: true, help: 'View the welcome message' }
  );

  registry.register(
    'setgoodbye',
    async (session, groupId, userId, args, config, _isAdmin, rawMsg) => {
      const text = args.join(' ');
      if (!text) {
        await reply(
          session,
          groupId,
          {
            text: gt(config, 'bot_replies.cmd_setgoodbye_usage', {
              prefix: config.commands.prefix,
            }),
          },
          rawMsg
        );
        return;
      }
      const store = loadModerationStore();
      const c = store.groups[groupId] || getGroupModerationConfig(groupId);
      if (!c.greetings) c.greetings = {};
      c.greetings.goodbye_text = text;
      c.greetings.goodbye_message = text;
      c.greetings.goodbye_enabled = true;
      saveModerationStore(store);
      await reply(
        session,
        groupId,
        { text: gt(config, 'bot_replies.goodbye_updated_success') },
        rawMsg
      );
    },
    { adminOnly: true, help: 'Set the goodbye message' }
  );

  registry.register(
    'goodbye',
    async (session, groupId, userId, args, config, _isAdmin, rawMsg) => {
      const text =
        config.greetings?.goodbye_text ||
        config.greetings?.goodbye_message ||
        gt(config, 'bot_replies.goodbye_template_default');
      await reply(
        session,
        groupId,
        { text: gt(config, 'bot_replies.current_goodbye_msg', { text }) },
        rawMsg
      );
    },
    { adminOnly: true, help: 'View the goodbye message' }
  );

  registry.register(
    'save',
    async (session, groupId, userId, args, config, _isAdmin, rawMsg) => {
      if (args.length < 2) {
        await reply(
          session,
          groupId,
          { text: gt(config, 'bot_replies.cmd_save_usage', { prefix: config.commands.prefix }) },
          rawMsg
        );
        return;
      }
      const name = args[0].toLowerCase().replace(/^#/, '');
      const content = args.slice(1).join(' ');
      const store = loadModerationStore();
      const c = store.groups[groupId] || getGroupModerationConfig(groupId);
      if (!c.notes) c.notes = {};
      c.notes[name] = content;
      saveModerationStore(store);
      await reply(
        session,
        groupId,
        { text: gt(config, 'bot_replies.note_saved_success', { name }) },
        rawMsg
      );
    },
    { adminOnly: true, aliases: ['safe'], help: 'Save a note (#name content)' }
  );

  registry.register(
    'get',
    async (session, groupId, userId, args, config, _isAdmin, rawMsg) => {
      if (args.length === 0) {
        await reply(
          session,
          groupId,
          { text: gt(config, 'bot_replies.cmd_get_usage', { prefix: config.commands.prefix }) },
          rawMsg
        );
        return;
      }
      const name = args[0].toLowerCase().replace(/^#/, '');
      const store = loadModerationStore();
      const c = store.groups[groupId] || getGroupModerationConfig(groupId);
      if (c.notes && c.notes[name]) {
        await reply(session, groupId, { text: c.notes[name] }, rawMsg);
      } else {
        await reply(
          session,
          groupId,
          { text: gt(config, 'bot_replies.note_not_found', { name }) },
          rawMsg
        );
      }
    },
    { help: 'Retrieve a note' }
  );

  registry.register(
    'notes',
    async (session, groupId, userId, args, config, _isAdmin, rawMsg) => {
      const store = loadModerationStore();
      const c = store.groups[groupId] || getGroupModerationConfig(groupId);
      const noteKeys = Object.keys(c.notes || {});
      if (noteKeys.length === 0) {
        await reply(session, groupId, { text: gt(config, 'bot_replies.notes_none_saved') }, rawMsg);
      } else {
        await reply(
          session,
          groupId,
          {
            text: gt(config, 'bot_replies.notes_list_header', {
              notes: noteKeys.map((k) => `• #${k}`).join('\n'),
            }),
          },
          rawMsg
        );
      }
    },
    { help: 'List all saved notes' }
  );

  registry.register(
    'filter',
    async (session, groupId, userId, args, config, _isAdmin, rawMsg) => {
      const text = args.join(' ');
      const prefix = config.commands?.prefix || '!';
      if (!text.includes('->')) {
        await reply(
          session,
          groupId,
          { text: gt(config, 'bot_replies.usage_filter', { prefix }) },
          rawMsg
        );
        return;
      }
      const [trigger, response] = text.split('->').map((s) => s.trim());
      if (!trigger || !response) return;
      const store = loadModerationStore();
      const c = store.groups[groupId] || getGroupModerationConfig(groupId);
      if (!Array.isArray(c.filters)) c.filters = [];
      c.filters.push({ trigger, response, action: 'reply' });
      saveModerationStore(store);
      await reply(
        session,
        groupId,
        { text: gt(config, 'bot_replies.filter_added', { trigger }) },
        rawMsg
      );
    },
    { adminOnly: true, help: 'Add auto-reply filter (trigger -> response)' }
  );

  registry.register(
    'stop',
    async (session, groupId, userId, args, config, _isAdmin, rawMsg) => {
      const prefix = config.commands?.prefix || '!';
      if (args.length === 0) {
        await reply(
          session,
          groupId,
          { text: gt(config, 'bot_replies.usage_stop', { prefix }) },
          rawMsg
        );
        return;
      }
      const trigger = args.join(' ').toLowerCase().trim();
      const store = loadModerationStore();
      const c = store.groups[groupId] || getGroupModerationConfig(groupId);
      if (Array.isArray(c.filters)) {
        c.filters = c.filters.filter((f) => f.trigger.toLowerCase() !== trigger);
        saveModerationStore(store);
        await reply(
          session,
          groupId,
          { text: gt(config, 'bot_replies.filter_stopped', { trigger }) },
          rawMsg
        );
      } else {
        await reply(session, groupId, { text: gt(config, 'bot_replies.filter_not_found') }, rawMsg);
      }
    },
    { adminOnly: true, help: 'Remove auto-reply filter' }
  );

  registry.register(
    'filters',
    async (session, groupId, userId, args, config, _isAdmin, rawMsg) => {
      const store = loadModerationStore();
      const c = store.groups[groupId] || getGroupModerationConfig(groupId);
      const filters = c.filters || [];
      if (filters.length === 0) {
        await reply(session, groupId, { text: gt(config, 'bot_replies.no_filters') }, rawMsg);
      } else {
        await reply(
          session,
          groupId,
          {
            text: gt(config, 'bot_replies.filters_list', {
              list: filters.map((f) => `• "${f.trigger}" → ${f.response}`).join('\n'),
            }),
          },
          rawMsg
        );
      }
    },
    { help: 'List all auto-reply filters' }
  );
}
