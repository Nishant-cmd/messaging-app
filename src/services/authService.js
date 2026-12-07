import bcrypt from "bcryptjs";
import { createUser, getUser, getUserByEmail } from "../models/userModel.js";
import { generateToken } from "./tokenService.js";
import { createHttpError } from "../middlewares/errorMiddleware.js";

export async function registerUser({ username, email, password }) {
  const [existingUsername, existingEmail] = await Promise.all([
    getUser(username),
    getUserByEmail(email),
  ]);
  if (existingUsername) {
    throw createHttpError(409, "Username is already taken");
  }
  if (existingEmail) {
    throw createHttpError(409, "Email is already registered");
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  return createUser(username, email, hashedPassword);
}

export async function loginUser({ username, password }) {
  const user = await getUser(username);

  if (!user) {
    throw createHttpError(401, "Invalid username or password");
  }

  const isValid = await bcrypt.compare(password, user.password);
  if (!isValid) {
    throw createHttpError(401, "Invalid username or password");
  }

  const payload = {
    id: user.id,
    username: user.username,
  };

  const token = generateToken(payload);

  const { password: _, ...safeUser } = user;
  return {
    token,
    user: safeUser,
  };
}
