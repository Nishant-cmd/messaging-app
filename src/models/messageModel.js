import { prisma } from "../../lib/prisma.js";

const createMessage = async (senderId, recipientId, content) => {
  try {
    const message = await prisma.message.create({
      data: {
        senderId,
        recipientId,
        content,
      },
    });
    return message;
  } catch (error) {
    console.error("Error creating message:", error);
    throw error;
  }
};

export default createMessage;
