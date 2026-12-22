import { uiAuthMiddleware, anyAuthMiddleware, apiLimiter } from '../../middleware.js';
import { asyncHandler } from './helpers.js';
import { handleGetChats } from './ui_api/chats.js';
import { handleGetMessages, handleSearchMessages } from './ui_api/messages.js';
import {
  handleGetPresence,
  handleCreateGroup,
  handleAddGroupParticipant,
  handleRemoveGroupParticipant,
  handlePollVote,
  handleGetAvatar,
  handleGetChatInfo,
} from './ui_api/actions.js';

export function registerUiApiRoutes(app) {
  app.get('/api/chats', uiAuthMiddleware, asyncHandler(handleGetChats));
  app.get('/api/messages', uiAuthMiddleware, handleGetMessages);
  app.get('/api/presence', uiAuthMiddleware, handleGetPresence);
  app.post('/api/groups/create', uiAuthMiddleware, handleCreateGroup);
  app.post('/api/group/participants/add', uiAuthMiddleware, handleAddGroupParticipant);
  app.post('/api/group/participants/remove', uiAuthMiddleware, handleRemoveGroupParticipant);
  app.post('/api/poll/vote', uiAuthMiddleware, handlePollVote);
  app.get('/api/messages/search', uiAuthMiddleware, handleSearchMessages);
  app.get('/api/avatar', apiLimiter, anyAuthMiddleware, asyncHandler(handleGetAvatar));
  app.get('/api/chat_info', uiAuthMiddleware, asyncHandler(handleGetChatInfo));
}
