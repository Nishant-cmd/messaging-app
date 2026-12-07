import { prisma } from "../lib/prisma.js";
import { userPublicSelect } from "./userModel.js";

const messageInclude = {
  sender: { select: userPublicSelect },
  receiver: { select: userPublicSelect },
};

const createMessage = async ({
  senderId,
  recipientId,
  conversationId,
  content,
}) => {
  return prisma.message.create({
    data: {
      senderId,
      recipientId,
      conversationId,
      content,
    },
    include: messageInclude,
  });
};

const getMessageById = async (messageId) => {
  return prisma.message.findUnique({
    where: {
      messageId,
    },
    include: messageInclude,
  });
};

const getMessagesByConversationId = async (
  conversationId,
  { limit = 50, offset = 0 } = {},
) => {
  return prisma.message.findMany({
    where: { conversationId },
    include: messageInclude,
    orderBy: {
      timeStamp: "asc",
    },
    take: limit,
    skip: offset,
  });
};

const getDirectMessagesBetweenUsers = async (
  userOneId,
  userTwoId,
  { limit = 20, offset = 0 } = {},
) => {
  return prisma.message.findMany({
    where: {
      OR: [
        { senderId: userOneId, recipientId: userTwoId },
        { senderId: userTwoId, recipientId: userOneId },
      ],
    },
    include: messageInclude,
    orderBy: {
      timeStamp: "asc",
    },
    take: limit,
    skip: offset,
  });
};

const updateMessageContent = async (messageId, content) => {
  return prisma.message.update({
    where: { messageId },
    data: { content },
    include: messageInclude,
  });
};

const markMessageAsRead = async (messageId) => {
  return prisma.message.update({
    where: {
      messageId,
    },
    data: {
      isRead: true,
    },
    include: messageInclude,
  });
};

const markConversationMessagesAsRead = async (conversationId, recipientId) => {
  return prisma.message.updateMany({
    where: {
      conversationId,
      recipientId,
      isRead: false,
    },
    data: {
      isRead: true,
    },
  });
};

const countUnreadMessagesByConversation = async (conversationId, userId) => {
  return prisma.message.count({
    where: {
      conversationId,
      recipientId: userId,
      isRead: false,
    },
  });
};

const deleteMessage = async (messageId) => {
  return prisma.message.delete({
    where: {
      messageId,
    },
  });
};

export {
  createMessage,
  getMessageById,
  getMessagesByConversationId,
  getDirectMessagesBetweenUsers,
  updateMessageContent,
  markMessageAsRead,
  markConversationMessagesAsRead,
  countUnreadMessagesByConversation,
  deleteMessage,
};
