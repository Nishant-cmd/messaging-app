import bcrypt from "bcryptjs";
import { createUser, getUser } from "../models/userModel.js";
import { generateToken } from "./tokenService.js";

export async function registerUser({ username, email, password }) {
  const hashedPassword = await bcrypt.hash(password, 10);
  const user = await createUser(username, email, hashedPassword);
  return user;
}

export async function loginUser({ username, password }) {
  const user = await getUser(username);

  if (!user) {
    throw new Error("Invalid username");
  }
  const isValid = await bcrypt.compare(password, user.password);
  if (!isValid) {
    throw new Error("Invalid  password");
  }
  const payload = {
    id: user.id,
    username: user.username,
  };
  const token = generateToken(payload);
  return {
    token,
    user,
  };
}
