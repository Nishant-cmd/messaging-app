import jwt from "jsonwebtoken";
import { loadJWTKeys } from "../config/jwt.js";

const { privateKey } = await loadJWTKeys();

export function generateToken(user) {
  return jwt.sign(user, privateKey, { algorithm: "RS256", expiresIn: "1hr" });
}
