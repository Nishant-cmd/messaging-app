import api from "./api";

/**
 * Message API calls
 * POST /messages  { recipientId, content, conversationId? }
 * GET /messages/conversation/:userId
 * GET /messages/conversations/:conversationId
 * PATCH /messages/conversations/:conversationId/read
 * PATCH /messages/:messageId/read
 * PATCH /messages/:messageId  { content }
 * DELETE /messages/:messageId
 */
export const messageService = {
  sendMessage: (payload) => api.post("/messages", payload),
  getDirectMessages: (userId, params) =>
    api.get(`/messages/conversation/${userId}`, { params }),
  getConversationMessages: (conversationId, params) =>
    api.get(`/messages/conversations/${conversationId}`, { params }),
  markMessageRead: (messageId) =>
    api.patch(`/messages/${messageId}/read`),
  markConversationRead: (conversationId) =>
    api.patch(`/messages/conversations/${conversationId}/read`),
  editMessage: (messageId, content) =>
    api.patch(`/messages/${messageId}`, { content }),
  deleteMessage: (messageId) => api.delete(`/messages/${messageId}`),
};