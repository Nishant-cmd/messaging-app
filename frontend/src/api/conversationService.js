import api from "./api";

/**
 * Conversation API calls
 * GET /conversations
 * POST /conversations  { recipientId }
 * GET /conversations/:conversationId
 * DELETE /conversations/:conversationId
 */
export const conversationService = {
  listConversations: () => api.get("/conversations"),
  createOrGetConversation: (recipientId) =>
    api.post("/conversations", { recipientId }),
  getConversation: (conversationId) =>
    api.get(`/conversations/${conversationId}`),
  deleteConversation: (conversationId) =>
    api.delete(`/conversations/${conversationId}`),
};