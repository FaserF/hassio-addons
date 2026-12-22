import { loadTelegramStore, saveTelegramStore } from '../../../whatsapp/telegram/store.js';
import { TelegramBotClient, sanitizeTelegramToken } from '../../../whatsapp/telegram/bot.js';
import { sessions } from '../../../session.js';

export function registerTelegramConfigRoutes(app) {
  // GET /api/telegram/config
  app.get('/api/telegram/config', (req, res) => {
    const store = loadTelegramStore();
    res.json({ success: true, data: store });
  });

  // POST /api/telegram/config & POST /api/telegram/toggle
  const handleTelegramConfigUpdate = async (req, res) => {
    const store = loadTelegramStore();
    const { enabled, offline_catchup } = req.body || {};

    if (enabled !== undefined) {
      store.enabled = Boolean(enabled);
    }

    if (offline_catchup !== undefined && typeof offline_catchup === 'object') {
      store.offline_catchup = {
        enabled: offline_catchup.enabled !== undefined ? Boolean(offline_catchup.enabled) : true,
        max_age_minutes: Math.max(1, Number(offline_catchup.max_age_minutes) || 2),
      };
    }

    saveTelegramStore(store);
    for (const s of sessions.values()) {
      if (s.eventQueue) {
        s.eventQueue.push({ type: 'config_updated', feature: 'telegram' });
      }
    }
    res.json({ success: true, data: store });
  };
  app.post('/api/telegram/config', handleTelegramConfigUpdate);
  app.post('/api/telegram/toggle', handleTelegramConfigUpdate);

  // GET /api/telegram/bots
  app.get('/api/telegram/bots', (req, res) => {
    const store = loadTelegramStore();
    res.json({ success: true, data: store.bots || [] });
  });

  // POST /api/telegram/bots
  app.post('/api/telegram/bots', async (req, res) => {
    const store = loadTelegramStore();
    const { id, name, token, enabled } = req.body || {};

    if (!token || !String(token).trim()) {
      return res.status(400).json({ success: false, error: 'Bot token is required' });
    }

    let botInfo;
    let username;
    let cleanToken;
    try {
      cleanToken = sanitizeTelegramToken(token);
      const bot = new TelegramBotClient(cleanToken);
      botInfo = await bot.getMe();
      username = botInfo ? botInfo.username || '' : '';
      const botId = id || `bot_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
      await bot.fetchUpdates(botId);
    } catch (err) {
      return res.status(400).json({ success: false, error: `Invalid Bot Token: ${err.message}` });
    }

    const botId = id || `bot_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const botName =
      name && String(name).trim()
        ? String(name).trim()
        : username
          ? `@${username}`
          : 'Telegram Bot';

    const botRecord = {
      id: botId,
      name: botName,
      token: cleanToken,
      username: username,
      info: botInfo,
      enabled: enabled !== undefined ? Boolean(enabled) : true,
    };

    if (!store.bots) store.bots = [];
    const idx = store.bots.findIndex((b) => b.id === botId);
    if (idx >= 0) {
      store.bots[idx] = botRecord;
    } else {
      store.bots.push(botRecord);
    }

    saveTelegramStore(store);
    res.json({ success: true, data: store.bots });
  });

  // DELETE /api/telegram/bots/:id
  app.delete('/api/telegram/bots/:id', (req, res) => {
    const store = loadTelegramStore();
    const { id } = req.params;
    const transferToBotId = req.query.transfer_to_bot_id || req.body?.transfer_to_bot_id;

    store.bots = (store.bots || []).filter((b) => b.id !== id);

    if (Array.isArray(store.mappings)) {
      if (transferToBotId) {
        store.mappings.forEach((m) => {
          if (m.bot_id === id || (!m.bot_id && store.bots.length > 0)) {
            m.bot_id = transferToBotId;
          }
        });
      } else {
        store.mappings = store.mappings.filter((m) => m.bot_id !== id);
      }
    }
    saveTelegramStore(store);
    res.json({ success: true, data: store.bots });
  });

  // GET /api/telegram/bots/:id/audit
  app.get('/api/telegram/bots/:id/audit', async (req, res) => {
    const store = loadTelegramStore();
    const { id } = req.params;
    const botRecord = (store.bots || []).find((b) => b.id === id);
    if (!botRecord || !botRecord.token) {
      return res.status(404).json({ success: false, error: 'Bot instance not found' });
    }
    try {
      const { TelegramBotClient } = await import('../../../whatsapp/telegram/bot.js');
      const { runTelegramBridgeAudit } = await import('../../../whatsapp/telegram/audit.js');
      const bot = new TelegramBotClient(botRecord.token);
      const report = await runTelegramBridgeAudit(bot);
      res.json({ success: true, data: report });
    } catch (e) {
      res.status(500).json({ success: false, error: e.message });
    }
  });

  // POST /api/telegram/bots/:id/fix
  app.post('/api/telegram/bots/:id/fix', async (req, res) => {
    const store = loadTelegramStore();
    const { id } = req.params;
    const { fix_keys } = req.body || {};
    const botRecord = (store.bots || []).find((b) => b.id === id);
    if (!botRecord || !botRecord.token) {
      return res.status(404).json({ success: false, error: 'Bot instance not found' });
    }
    try {
      const { TelegramBotClient } = await import('../../../whatsapp/telegram/bot.js');
      const { executeTelegramBridgeFix } = await import('../../../whatsapp/telegram/audit.js');
      const bot = new TelegramBotClient(botRecord.token);
      const results = await executeTelegramBridgeFix(bot, fix_keys);
      res.json({ success: true, data: results, message: 'Automated bridge fixes executed' });
    } catch (e) {
      res.status(500).json({ success: false, error: e.message });
    }
  });

  // GET /api/telegram/chats
  app.get('/api/telegram/chats', async (req, res) => {
    const store = loadTelegramStore();
    const { bot_id } = req.query || {};
    const bots = (store.bots || []).filter((b) => b.enabled && b.token);
    for (const b of bots) {
      if (bot_id && b.id !== bot_id) continue;
      try {
        const bot = new TelegramBotClient(b.token);
        await bot.fetchUpdates(b.id);
      } catch (e) {
        // Ignore fetch updates error
      }
    }
    const updatedStore = loadTelegramStore();
    let chats = Object.values(updatedStore.cached_chats || {});
    if (bot_id) {
      chats = chats.filter((c) => !c.bot_id || c.bot_id === bot_id);
    }
    res.json({ success: true, data: chats });
  });
}
