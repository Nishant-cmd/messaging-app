import { prisma } from "../lib/prisma.js";
import { userPublicSelect } from "./userModel.js";

const addContact = async (userId, contactUserId) => {
  return prisma.contact.create({
    data: {
      userId,
      contactUserId,
    },
    include: {
      contactUser: { select: userPublicSelect },
    },
  });
};

const getContactsByUserId = async (userId) => {
  return prisma.contact.findMany({
    where: {
      userId,
    },
    include: {
      contactUser: { select: userPublicSelect },
    },
    orderBy: {
      createdAt: "desc",
    },
  });
};

const findContact = async (userId, contactUserId) => {
  return prisma.contact.findUnique({
    where: {
      userId_contactUserId: {
        userId,
        contactUserId,
      },
    },
    include: {
      contactUser: {
        select: userPublicSelect,
      },
    },
  });
};

const removeContact = async (userId, contactUserId) => {
  return prisma.contact.delete({
    where: {
      userId_contactUserId: {
        userId,
        contactUserId,
      },
    },
  });
};

export { addContact, getContactsByUserId, findContact, removeContact };
