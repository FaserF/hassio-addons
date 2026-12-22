import {
  loadModerationStore,
  saveModerationStore,
  getGroupModerationConfig,
  setGroupModerationConfig,
} from '../../../whatsapp/moderation/store.js';
import {
  issueUserWarning,
  clearUserWarnings,
  setUserCaptchaVerification,
  getGroupCaptchaUsers,
} from '../../../whatsapp/moderation/engine.js';
import {
  exportGroupModeration,
  importGroupModeration,
} from '../../../whatsapp/moderation/migration.js';
import { sessions } from '../../../session.js';

// POST /api/moderation/groups/:groupId/enable
export function handleEnableGroup(req, res) {
  const { groupId } = req.params;
  const config = getGroupModerationConfig(groupId);
  config.enabled = true;
  setGroupModerationConfig(groupId, config);
  res.json({ success: true, data: config });
}

// POST /api/moderation/groups/:groupId/disable
export function handleDisableGroup(req, res) {
  const { groupId } = req.params;
  const config = getGroupModerationConfig(groupId);
  config.enabled = false;
  setGroupModerationConfig(groupId, config);
  res.json({ success: true, data: config });
}

// POST /api/moderation/groups/:groupId/warn
export async function handleWarnUser(req, res) {
  const { groupId } = req.params;
  const { user_id, reason } = req.body || {};
  if (!user_id) {
    return res.status(400).json({ success: false, error: 'Missing user_id parameter' });
  }

  const session = Array.from(sessions.values()).find((s) => s.isConnected);
  if (session) {
    await issueUserWarning(session, groupId, user_id, reason || 'Manual admin warning');
  }

  const config = getGroupModerationConfig(groupId);
  res.json({ success: true, data: config.warnings });
}

// DELETE /api/moderation/groups/:groupId/warn/:userId
export function handleClearWarnings(req, res) {
  const { groupId, userId } = req.params;
  const cleared = clearUserWarnings(groupId, userId);
  const config = getGroupModerationConfig(groupId);
  res.json({ success: true, cleared, data: config.warnings });
}

// GET /api/moderation/groups/:groupId/captcha/users
export async function handleGetCaptchaUsers(req, res) {
  try {
    const { groupId } = req.params;
    const session = Array.from(sessions.values()).find((s) => s.isConnected);
    const users = await getGroupCaptchaUsers(groupId, session);
    // Sanitize to ensure JSON-serializable output (remove undefined/function values)
    const sanitized = JSON.parse(JSON.stringify(users));
    res.json({ success: true, data: sanitized });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
}

// POST /api/moderation/groups/:groupId/captcha/verify
export function handleVerifyCaptcha(req, res) {
  const { groupId } = req.params;
  const { user_id, verified } = req.body || {};
  if (!user_id) {
    return res.status(400).json({ success: false, error: 'Missing user_id parameter' });
  }
  const session = Array.from(sessions.values()).find((s) => s.isConnected);
  const record = setUserCaptchaVerification(groupId, user_id, Boolean(verified), session);
  res.json({ success: true, data: record });
}

// POST /api/moderation/groups/:groupId/reports/:reportId/resolve
export function handleResolveReport(req, res) {
  const { groupId, reportId } = req.params;
  const store = loadModerationStore();
  const config = store.groups[groupId] || getGroupModerationConfig(groupId);
  if (Array.isArray(config.reports)) {
    const rep = config.reports.find((r) => r.id === reportId);
    if (rep) {
      rep.status = 'resolved';
      store.groups[groupId] = config;
      saveModerationStore(store);
    }
  }
  res.json({ success: true, data: config.reports });
}

// POST /api/moderation/groups/:groupId/export
export function handleExportGroupConfig(req, res) {
  const { groupId } = req.params;
  const exported = exportGroupModeration(groupId);
  res.json({ success: true, data: exported });
}

// POST /api/moderation/groups/:groupId/import
export function handleImportGroupConfig(req, res) {
  const { groupId } = req.params;
  const importData = req.body;
  try {
    const updated = importGroupModeration(groupId, importData);
    res.json({ success: true, data: updated });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
}

// DELETE /api/moderation/groups/:groupId/ban/:userId
export function handleUnbanUser(req, res) {
  const { groupId, userId } = req.params;
  if (
    !userId ||
    !groupId ||
    userId === '__proto__' ||
    userId === 'constructor' ||
    userId === 'prototype' ||
    groupId === '__proto__' ||
    groupId === 'constructor' ||
    groupId === 'prototype'
  ) {
    return res.status(400).json({ success: false, error: 'Invalid ID' });
  }
  const config = getGroupModerationConfig(groupId);
  if (config.banned_users && Object.prototype.hasOwnProperty.call(config.banned_users, userId)) {
    delete config.banned_users[userId];
    setGroupModerationConfig(groupId, config);
    res.json({ success: true, data: config.banned_users });
  } else {
    res.status(404).json({ success: false, error: 'Ban record not found' });
  }
}

// DELETE /api/moderation/groups/:groupId/kick/:userId
export function handleRemoveKickLog(req, res) {
  const { groupId, userId } = req.params;
  if (
    !userId ||
    !groupId ||
    userId === '__proto__' ||
    userId === 'constructor' ||
    userId === 'prototype' ||
    groupId === '__proto__' ||
    groupId === 'constructor' ||
    groupId === 'prototype'
  ) {
    return res.status(400).json({ success: false, error: 'Invalid ID' });
  }
  const config = getGroupModerationConfig(groupId);
  if (Array.isArray(config.kick_log)) {
    config.kick_log = config.kick_log.filter((k) => k && k.userId !== userId);
    setGroupModerationConfig(groupId, config);
  }
  res.json({ success: true, data: config.kick_log || [] });
}

// DELETE /api/moderation/groups/:groupId/mute/:userId
export function handleUnmuteUser(req, res) {
  const { groupId, userId } = req.params;
  if (
    !userId ||
    !groupId ||
    userId === '__proto__' ||
    userId === 'constructor' ||
    userId === 'prototype' ||
    groupId === '__proto__' ||
    groupId === 'constructor' ||
    groupId === 'prototype'
  ) {
    return res.status(400).json({ success: false, error: 'Invalid ID' });
  }
  const config = getGroupModerationConfig(groupId);
  if (config.muted_users && Object.prototype.hasOwnProperty.call(config.muted_users, userId)) {
    delete config.muted_users[userId];
    setGroupModerationConfig(groupId, config);
    res.json({ success: true, data: config.muted_users });
  } else {
    res.status(404).json({ success: false, error: 'Mute record not found' });
  }
}

// GET /api/moderation/federations
export function handleGetFederations(req, res) {
  const store = loadModerationStore();
  res.json({ success: true, data: store.federations || [] });
}

// POST /api/moderation/federations
export function handleUpsertFederation(req, res) {
  const store = loadModerationStore();
  const { id, name, banned_users } = req.body || {};
  if (!id || !name) {
    return res.status(400).json({ success: false, error: 'Missing federation id or name' });
  }

  if (!store.federations) store.federations = [];
  const idx = store.federations.findIndex((f) => f.id === id);
  const fedObj = {
    id,
    name,
    banned_users: Array.isArray(banned_users) ? banned_users : [],
  };

  if (idx >= 0) {
    store.federations[idx] = fedObj;
  } else {
    store.federations.push(fedObj);
  }

  saveModerationStore(store);
  res.json({ success: true, data: store.federations });
}
