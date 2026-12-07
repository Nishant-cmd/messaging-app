import {
  createMessage,
  deleteMessage,
  getDirectMessagesBetweenUsers,
  getMessageById,
  getMessagesByConversationId,
  markConversationMessagesAsRead,
  markMessageAsRead,
  updateMessageContent,
} from "../models/messageModel.js";

import {
  createConversation,
  findConversationById,
  findDirectConversationBetweenUsers,
  touchConversation,
} from "../models/conversationModel.js";

import { createNotification } from "../models/notificationModel.js";
import { getUserById } from "../models/userModel.js";
import { createHttpError } from "../middlewares/errorMiddleware.js";
import { assertConversationAccess } from "./conversationService.js";

export async function sendMessage({
  senderId,
  recipientId,
  content,
  conversationId,
}) {
  if (senderId === recipientId) {
    throw createHttpError(400, "You cannot send a message to yourself");
  }

  const [sender, recipient] = await Promise.all([
    getUserById(senderId),
    getUserById(recipientId),
  ]);

  if (!sender) {
    throw createHttpError(404, "Sender user not found");
  }
  if (!recipient) {
    throw createHttpError(404, "Recipient user not found");
  }

  let targetConversationId = conversationId;

  if (targetConversationId !== undefined && targetConversationId !== null) {
    const conversation = await findConversationById(targetConversationId);
    assertConversationAccess(conversation, senderId);

    const isRecipientInConversation =
      conversation.userOneId === recipientId ||
      conversation.userTwoId === recipientId;

    if (!isRecipientInConversation) {
      throw createHttpError(
        400,
        "Recipient is not a participant in this conversation",
      );
    }
  } else {
    let conversation = await findDirectConversationBetweenUsers(
      senderId,
      recipientId,
    );

    if (!conversation) {
      const [userOneId, userTwoId] =
        senderId < recipientId
          ? [senderId, recipientId]
          : [recipientId, senderId];

      conversation = await createConversation({
        userOneId,
        userTwoId,
      });
    }

    targetConversationId = conversation.conversationId;
  }

  const message = await createMessage({
    senderId,
    recipientId,
    conversationId: targetConversationId,
    content,
  });

  await Promise.all([
    touchConversation(targetConversationId),
    createNotification({
      userId: recipientId,
      content: `New message from ${sender.username}`,
    }),
  ]);

  return message;
}

export async function getMessagesWithUser(
  currentUserId,
  otherUserId,
  pagination,
) {
  const otherUser = await getUserById(otherUserId);
  if (!otherUser) {
    throw createHttpError(404, "User not found");
  }

  return getDirectMessagesBetweenUsers(currentUserId, otherUserId, pagination);
}

export async function getConversationMessages(
  conversationId,
  currentUserId,
  pagination,
) {
  const conversation = await findConversationById(conversationId);
  assertConversationAccess(conversation, currentUserId);

  return getMessagesByConversationId(conversationId, pagination);
}

export async function editMessage(messageId, currentUserId, content) {
  const message = await getMessageById(messageId);
  if (!message) {
    throw createHttpError(404, "Message not found");
  }
  if (message.senderId !== currentUserId) {
    throw createHttpError(403, "You can only edit your own messages");
  }

  return updateMessageContent(messageId, content);
}

export async function markAsRead(messageId, currentUserId) {
  const message = await getMessageById(messageId);
  if (!message) {
    throw createHttpError(404, "Message not found");
  }
  if (message.recipientId !== currentUserId) {
    throw createHttpError(403, "Only the recipient can mark a message as read");
  }

  return markMessageAsRead(messageId);
}

export async function markConversationRead(conversationId, currentUserId) {
  const conversation = await findConversationById(conversationId);
  assertConversationAccess(conversation, currentUserId);

  return markConversationMessagesAsRead(conversationId, currentUserId);
}

export async function removeMessage(messageId, currentUserId) {
  const message = await getMessageById(messageId);
  if (!message) {
    throw createHttpError(404, "Message not found");
  }
  if (message.senderId !== currentUserId) {
    throw createHttpError(403, "You can only delete your own messages");
  }

  return deleteMessage(messageId);
}
