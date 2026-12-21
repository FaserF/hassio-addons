import { authMiddleware } from '../../middleware.js';
import { asyncHandler } from './helpers.js';
import {
  handleSendMessage,
  handleSendImage,
  handleSendPoll,
  handleSendLocation,
  handleSendEvent,
  handleSendButtons,
} from './messaging/basic.js';
import {
  handleSendDocument,
  handleSendSticker,
  handleSendGif,
  handleSendVideo,
  handleSendAudio,
} from './messaging/media.js';
import {
  handleRevokeMessage,
  handleEditMessage,
  handleSendList,
  handleSendContact,
  handleSendReaction,
  handleStarMessage,
  handleUnstarMessage,
  handlePinMessage,
  handleUnpinMessage,
} from './messaging/interactive.js';
import { handleForwardMessage, handleSendStatus } from './messaging/forwarding.js';
import {
  handleArchiveChat,
  handleUnarchiveChat,
  handleMuteChat,
  handleUnmuteChat,
  handleMarkAsUnread,
  handleClearChat,
  handleDeleteChat,
  handleGetChatMessages,
} from './messaging/chats.js';

export function registerMessagingRoutes(app) {
  app.post('/send_message', authMiddleware, asyncHandler(handleSendMessage));
  app.post('/send_image', authMiddleware, asyncHandler(handleSendImage));
  app.post('/send_poll', authMiddleware, asyncHandler(handleSendPoll));
  app.post('/send_location', authMiddleware, asyncHandler(handleSendLocation));
  app.post('/send_event', authMiddleware, asyncHandler(handleSendEvent));
  app.post('/send_buttons', authMiddleware, asyncHandler(handleSendButtons));
  app.post('/send_document', authMiddleware, asyncHandler(handleSendDocument));
  app.post('/send_sticker', authMiddleware, asyncHandler(handleSendSticker));
  app.post('/send_gif', authMiddleware, asyncHandler(handleSendGif));
  app.post('/send_video', authMiddleware, asyncHandler(handleSendVideo));
  app.post('/send_audio', authMiddleware, asyncHandler(handleSendAudio));
  app.post('/revoke_message', authMiddleware, asyncHandler(handleRevokeMessage));
  app.post('/edit_message', authMiddleware, asyncHandler(handleEditMessage));
  app.post('/send_list', authMiddleware, asyncHandler(handleSendList));
  app.post('/send_contact', authMiddleware, asyncHandler(handleSendContact));
  app.post('/send_reaction', authMiddleware, asyncHandler(handleSendReaction));
  app.post('/star_message', authMiddleware, asyncHandler(handleStarMessage));
  app.post('/unstar_message', authMiddleware, asyncHandler(handleUnstarMessage));
  app.post('/pin_message', authMiddleware, asyncHandler(handlePinMessage));
  app.post('/unpin_message', authMiddleware, asyncHandler(handleUnpinMessage));
  app.post('/forward_message', authMiddleware, asyncHandler(handleForwardMessage));
  app.post('/send_status', authMiddleware, asyncHandler(handleSendStatus));
  app.post('/chats/archive', authMiddleware, asyncHandler(handleArchiveChat));
  app.post('/chats/unarchive', authMiddleware, asyncHandler(handleUnarchiveChat));
  app.post('/chats/mute', authMiddleware, asyncHandler(handleMuteChat));
  app.post('/chats/unmute', authMiddleware, asyncHandler(handleUnmuteChat));
  app.post('/mark_as_unread', authMiddleware, asyncHandler(handleMarkAsUnread));
  app.post('/chats/clear', authMiddleware, asyncHandler(handleClearChat));
  app.all('/chats/delete', authMiddleware, asyncHandler(handleDeleteChat));
  app.all('/chats/messages', authMiddleware, asyncHandler(handleGetChatMessages));
}
