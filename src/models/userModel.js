import { prisma } from "../lib/prisma.js";

export const userPublicSelect = {
  id: true,
  username: true,
  email: true,
  createdAt: true,
  updatedAt: true,
};

const createUser = async (username, email, password) => {
  return prisma.user.create({
    data: {
      username,
      email,
      password,
    },
    select: userPublicSelect,
  });
};

const getUser = async (username) => {
  return prisma.user.findUnique({
    where: {
      username,
    },
  });
};

const getUserByEmail = async (email) => {
  return prisma.user.findUnique({
    where: {
      email,
    },
    select: userPublicSelect,
  });
};

const getUserById = async (userID) => {
  return prisma.user.findUnique({
    where: {
      id: userID,
    },
    select: userPublicSelect,
  });
};

const getUserWithPasswordById = async (userID) => {
  return prisma.user.findUnique({
    where: {
      id: userID,
    },
  });
};

const getAllUsers = async (excludeUserId) => {
  return prisma.user.findMany({
    where: excludeUserId
      ? {
        id: {
          not: excludeUserId,
        },
      }
      : undefined,
    select: userPublicSelect,
    orderBy: {
      username: "asc",
    },
  });
};

const searchUsers = async (query, excludeUserId) => {
  return prisma.user.findMany({
    where: {
      AND: [
        excludeUserId
          ? {
            id: {
              not: excludeUserId,
            },
          }
          : {},
        {
          OR: [
            {
              username: {
                contains: query,
                mode: "insensitive",
              },
            },
            {
              email: {
                contains: query,
                mode: "insensitive",
              },
            },
          ],
        },
      ],
    },
    select: userPublicSelect,
    orderBy: {
      username: "asc",
    },
  });
};

const updateUser = async (userId, data) => {
  return prisma.user.update({
    where: {
      id: userId,
    },
    data,
    select: userPublicSelect,
  });
};

const deleteUser = async (userId) => {
  return prisma.user.delete({
    where: {
      id: userId,
    },
    select: userPublicSelect,
  });
};

export {
  createUser,
  getUser,
  getUserByEmail,
  getUserById,
  getUserWithPasswordById,
  getAllUsers,
  searchUsers,
  updateUser,
  deleteUser,
};
