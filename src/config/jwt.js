import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const privateKeyPath = path.resolve(__dirname, "../secrets/private_key.pem");
const publicKeyPath = path.resolve(__dirname, "../secrets/public_key.pem");

export async function loadJWTKeys() {
  if (process.env.JWT_PRIVATE_KEY && process.env.JWT_PUBLIC_KEY) {
    return {
      privateKey: process.env.JWT_PRIVATE_KEY.replace(/\\n/g, "\n"),
      publicKey: process.env.JWT_PUBLIC_KEY.replace(/\\n/g, "\n"),
    };
  }

  const [privateKey, publicKey] = await Promise.all([
    fs.readFile(privateKeyPath, "utf8"),
    fs.readFile(publicKeyPath, "utf8"),
  ]);

  return {
    privateKey,
    publicKey,
  };
}
