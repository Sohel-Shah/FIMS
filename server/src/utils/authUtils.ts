// src/utils/authUtils.ts
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "crypto";

const SALT_ROUNDS = 10;

// Never fall back to a hardcoded default here - a secret baked into source
// code is public the moment the code is read, and lets anyone forge a valid
// token for any role. Fail fast instead of silently running insecurely.
if (!process.env.JWT_SECRET) {
  throw new Error(
    "JWT_SECRET environment variable is not set. Generate one (e.g. `node -e \"console.log(require('crypto').randomBytes(48).toString('base64'))\"`) and add it to server/.env before starting the server."
  );
}
export const JWT_SECRET = process.env.JWT_SECRET;

// 1. Scramble the password (used during Registration)
export const hashPassword = async (password: string) => {
  return await bcrypt.hash(password, SALT_ROUNDS);
};

// 2. Check password (used during Login)
export const comparePassword = async (plainPassword: string, hashedPassword: string) => {
  return await bcrypt.compare(plainPassword, hashedPassword);
};

// 3. Generate the Digital Badge (Token)
export const generateToken = (userId: string, role: string) => {
  return jwt.sign({ userId, role }, JWT_SECRET, {
    expiresIn: "7d", // Token lasts for 7 days
  });
};

// 4. Generate a random login password (used when auto-creating accounts, e.g. admission confirmation)
export const genPassword = () => {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";
  let pw = "";
  for (let i = 0; i < 10; i++) pw += chars[crypto.randomInt(chars.length)];
  return pw + "!" + crypto.randomInt(10, 99);
};