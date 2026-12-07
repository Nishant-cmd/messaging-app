import {
  createConversation,
  deleteConversation,
  findConversationById,
  findDirectConversationBetweenUsers,
  getConversationsForUser,
} from "../models/conversationModel.js";

import {
  countUnreadMessagesByConversation,
  getMessagesByConversationId,
} from "../models/messageModel.js";

import { getUserById } from "../models/userModel.js";
import { createHttpError } from "../middlewares/errorMiddleware.js";

export function assertConversationAccess(conversation, userId) {
  if (!conversation) {
    throw createHttpError(404, "Conversation not found");
  }
  const isParticipant =
    conversation.userOneId === userId || conversation.userTwoId === userId;
  if (!isParticipant) {
    throw createHttpError(403, "You do not have access to this conversation");
  }
}

export async function listUserConversations(userId) {
  const conversations = await getConversationsForUser(userId);

  return Promise.all(
    conversations.map(async (conv) => {
      const unreadCount = await countUnreadMessagesByConversation(
        conv.conversationId,
        userId,
      );

      const otherParticipant =
        conv.userOneId === userId ? conv.userTwo : conv.userOne;
      return {
        ...conv,
        otherParticipant: otherParticipant || null,
        lastMessage: conv.messages[0] || null,
        unreadCount,
      };
    }),
  );
}

export async function getOrCreateConversation(senderId, { recipientId }) {
  if (senderId === recipientId) {
    throw createHttpError(400, "Cannot create a conversation with yourself");
  }

  const recipient = await getUserById(recipientId);
  if (!recipient) {
    throw createHttpError(404, "Recipient user not found");
  }
  const existing = await findDirectConversationBetweenUsers(
    senderId,
    recipientId,
  );
  if (existing) {
    return existing;
  }

  const [userOneId, userTwoId] =
    senderId < recipientId ? [senderId, recipientId] : [recipientId, senderId];

  return createConversation({
    userOneId,
    userTwoId,
  });
}

export async function getConversationDetails(conversationId, userId) {
  const conversation = await findConversationById(conversationId);
  assertConversationAccess(conversation, userId);

  const messages = await getMessagesByConversationId(conversationId);
  return {
    ...conversation,
    messages,
  };
}

export async function removeConversation(conversationId, userId) {
  const conversation = await findConversationById(conversationId);
  assertConversationAccess(conversation, userId);

  return deleteConversation(conversationId);
}
