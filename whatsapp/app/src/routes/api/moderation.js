import { uiAuthMiddleware } from '../../middleware.js';
import {
  handleDiagnostics,
  handleTestAegisbot,
  handleListCommands,
  handleExportArchive,
  handleGetConfig,
  handleUpdateConfig,
} from './moderation/diagnostics.js';
import {
  handleEnableGroup,
  handleDisableGroup,
  handleWarnUser,
  handleClearWarnings,
  handleGetCaptchaUsers,
  handleVerifyCaptcha,
  handleResolveReport,
  handleExportGroupConfig,
  handleImportGroupConfig,
  handleUnbanUser,
  handleRemoveKickLog,
  handleUnmuteUser,
  handleGetFederations,
  handleUpsertFederation,
} from './moderation/groups.js';
import { handleAutoTest } from './moderation/autotest.js';

export function registerModerationRoutes(app) {
  app.get('/api/moderation/diagnostics', handleDiagnostics);
  app.post('/api/moderation/test-aegisbot', uiAuthMiddleware, handleTestAegisbot);
  app.get('/api/moderation/commands', handleListCommands);
  app.get(['/api/moderation/export', '/api/moderation/export/:groupId'], handleExportArchive);
  app.get('/api/moderation/config', handleGetConfig);
  app.post('/api/moderation/config', handleUpdateConfig);
  app.post('/api/moderation/groups/:groupId/enable', handleEnableGroup);
  app.post('/api/moderation/groups/:groupId/disable', handleDisableGroup);
  app.post('/api/moderation/groups/:groupId/warn', handleWarnUser);
  app.delete('/api/moderation/groups/:groupId/warn/:userId', handleClearWarnings);
  app.get('/api/moderation/groups/:groupId/captcha/users', handleGetCaptchaUsers);
  app.post('/api/moderation/groups/:groupId/captcha/verify', handleVerifyCaptcha);
  app.post('/api/moderation/groups/:groupId/reports/:reportId/resolve', handleResolveReport);
  app.post('/api/moderation/groups/:groupId/export', handleExportGroupConfig);
  app.post('/api/moderation/groups/:groupId/import', handleImportGroupConfig);
  app.delete('/api/moderation/groups/:groupId/ban/:userId', handleUnbanUser);
  app.delete('/api/moderation/groups/:groupId/kick/:userId', handleRemoveKickLog);
  app.delete('/api/moderation/groups/:groupId/mute/:userId', handleUnmuteUser);
  app.get('/api/moderation/federations', handleGetFederations);
  app.post('/api/moderation/federations', handleUpsertFederation);
  app.post('/api/moderation/autotest', handleAutoTest);
}
