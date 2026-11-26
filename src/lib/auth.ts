import {
  scryptSync,
  randomBytes,
  timingSafeEqual,
  createHmac,
} from "node:crypto";
import { cookies } from "next/headers";
export function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  return `${salt}:${scryptSync(password, salt, 64).toString("hex")}`;
}
export function verifyPassword(password: string, hash: string) {
  const [salt, key] = hash.split(":");
  if (!salt || !key) return false;
  const actual = scryptSync(password, salt, 64);
  const expected = Buffer.from(key, "hex");
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}
function sign(value: string) {
  if (!process.env.SESSION_SECRET) throw new Error("SESSION_SECRET required");
  return createHmac("sha256", process.env.SESSION_SECRET)
    .update(value)
    .digest("hex");
}
export function createSession() {
  const expiry = String(Date.now() + 8 * 60 * 60 * 1000);
  return `${expiry}.${sign(expiry)}`;
}
export function validSession(token: string | undefined) {
  if (!token || !process.env.SESSION_SECRET) return false;
  const parts = token.split(".");
  const [expiry, signature] = parts;
  const expiresAt = Number(expiry);
  if (
    parts.length !== 2 ||
    !signature ||
    !Number.isSafeInteger(expiresAt) ||
    expiresAt <= Date.now()
  )
    return false;
  const expected = Buffer.from(sign(expiry));
  const actual = Buffer.from(signature);
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}
export async function isAdmin() {
  return validSession((await cookies()).get("jaguar-session")?.value);
}
