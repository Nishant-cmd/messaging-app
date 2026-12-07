import bcrypt from "bcryptjs";
import {
  getAllUsers,
  getUser,
  getUserByEmail,
  getUserById,
  getUserWithPasswordById,
  searchUsers,
  updateUser,
  deleteUser,
} from "../models/userModel.js";
import { createHttpError } from "../middlewares/errorMiddleware.js";

export async function getUsers(excludeUserId) {
  return getAllUsers(excludeUserId);
}

export async function searchUsersByQuery(query, currentUserId) {
  const trimmed = (query || "").trim();
  if (!trimmed) {
    return [];
  }
  return searchUsers(trimmed, currentUserId);
}

export async function getUserProfile(userId) {
  const user = await getUserById(userId);
  if (!user) {
    throw createHttpError(404, "User not found");
  }
  return user;
}

export async function updateUsername(userId, newUsername) {
  const existingUser = await getUser(newUsername);
  if (existingUser && existingUser.id !== userId) {
    throw createHttpError(409, "Username is already taken");
  }
  return updateUser(userId, { username: newUsername });
}

export async function updateProfile(userId, { username, email }) {
  const updateData = {};
  if (username !== undefined) {
    const existingByUsername = await getUser(username);
    if (existingByUsername && existingByUsername.id !== userId) {
      throw createHttpError(409, "Username is already taken");
    }
    updateData.username = username;
  }

  if (email !== undefined) {
    const existingByEmail = await getUserByEmail(email);
    if (existingByEmail && existingByEmail.id !== userId) {
      throw createHttpError(409, "Email is already registered");
    }
    updateData.email = email;
  }

  if (Object.keys(updateData).length === 0) {
    throw createHttpError(400, "No profile fields provided to update");
  }
  return updateUser(userId, updateData);
}

export async function updatePassword(userId, currentPassword, newPassword) {
  const user = await getUserWithPasswordById(userId);
  if (!user) {
    throw createHttpError(404, "User not found");
  }

  const isMatch = await bcrypt.compare(currentPassword, user.password);
  if (!isMatch) {
    throw createHttpError(401, "Current password is incorrect");
  }

  const hashedPassword = await bcrypt.hash(newPassword, 10);
  await updateUser(userId, { password: hashedPassword });
}

export async function deleteAccount(userId) {
  await getUserProfile(userId);
  return deleteUser(userId);
}
