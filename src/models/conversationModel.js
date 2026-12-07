import { prisma } from "../lib/prisma.js";
import { userPublicSelect } from "./userModel.js";

const createConversation = async ({ userOneId, userTwoId }) => {
  return prisma.conversation.create({
    data: {
      userOneId,
      userTwoId,
    },
    include: {
      userOne: { select: userPublicSelect },
      userTwo: { select: userPublicSelect },
    },
  });
};

const findConversationById = async (conversationId) => {
  return prisma.conversation.findUnique({
    where: {
      conversationId,
    },
    include: {
      userOne: { select: userPublicSelect },
      userTwo: { select: userPublicSelect },
    },
  });
};

const findDirectConversationBetweenUsers = async (userAId, userBId) => {
  return prisma.conversation.findFirst({
    where: {
      OR: [
        { userOneId: userAId, userTwoId: userBId },
        { userOneId: userBId, userTwoId: userAId },
        {
          messages: {
            some: {
              OR: [
                {
                  senderId: userAId,
                  recipientId: userBId,
                },
                {
                  senderId: userBId,
                  recipientId: userAId,
                },
              ],
            },
          },
        },
      ],
    },
    orderBy: {
      updatedAt: "desc",
    },
    include: {
      userOne: {
        select: userPublicSelect,
      },
      userTwo: {
        select: userPublicSelect,
      },
    },
  });
};

const getConversationsForUser = async (userId) => {
  return prisma.conversation.findMany({
    where: {
      OR: [
        { userOneId: userId },
        { userTwoId: userId },
        {
          messages: {
            some: {
              OR: [{ senderId: userId }, { recipientId: userId }],
            },
          },
        },
      ],
    },
    include: {
      userOne: { select: userPublicSelect },
      userTwo: { select: userPublicSelect },
      messages: {
        orderBy: {
          timeStamp: "desc",
        },
        take: 1,
        include: {
          sender: { select: userPublicSelect },
          receiver: { select: userPublicSelect },
        },
      },
    },
    orderBy: {
      updatedAt: "desc",
    },
  });
};

const touchConversation = async (conversationId) => {
  return prisma.conversation.update({
    where: {
      conversationId,
    },
    data: {
      updatedAt: new Date(),
    },
  });
};

const deleteConversation = async (conversationId) => {
  return prisma.conversation.delete({
    where: {
      conversationId,
    },
  });
};

export {
  createConversation,
  findConversationById,
  findDirectConversationBetweenUsers,
  getConversationsForUser,
  touchConversation,
  deleteConversation,
};
