import { prisma } from "../../lib/prisma.js";

const createUser = async (username, email, password) => {
  try {
    const user = await prisma.user.create({
      data: {
        username,
        email,
        password,
      },
      select: {
        id: true,
        username: true,
        email: true,
      },
    });
    return user;
  } catch (error) {
    console.log("Error creating user", error);
    throw error;
  }
};

const getUser = async (username) => {
  try {
    const user = await prisma.user.findUnique({
      where: {
        username,
      },
    });
    return user;
  } catch (err) {
    console.log(`Error fetching username ${username}`);
    throw err;
  }
};

const getUserById = async (userID) => {
  try {
    const user = await prisma.user.findUnique({
      where: {
        id: userID,
      },
      select: {
        id: true,
        username: true,
        email: true,
      },
    });
    return user;
  } catch (err) {
    console.log(`No user with ${userID}exists`);
    throw err;
  }
};

const getAllUsers = async () => {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        username: true,
        email: true,
      },
    });
    return users;
  } catch (error) {
    console.log("Error fetching all user", error);
    throw error;
  }
};

export { createUser, getUser, getUserById, getAllUsers };
