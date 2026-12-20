import { createHmac } from "node:crypto";
import { isIP } from "node:net";
import { db } from "./db";

export function clientAddress(headers: Headers) {
  // Only the bundled reverse proxy may supply this header. Never expose app:3000.
  const value =
    process.env.TRUST_PROXY === "true"
      ? headers.get("x-jaguar-client-ip")?.trim()
      : undefined;
  return value && isIP(value) ? value : "untrusted-client";
}

export async function consumeRateLimit(
  identifier: string,
  limit: number,
  windowMs: number,
) {
  const secret = process.env.SESSION_SECRET;
  if (!secret) throw new Error("Session configuration missing");
  const key = createHmac("sha256", secret).update(identifier).digest("hex");
  const now = new Date();
  const expires = new Date(now.getTime() + windowMs);
  await db.rateLimit.deleteMany({ where: { expiresAt: { lt: now } } });
  // Atomic across requests, workers and restarts. No raw IPs/usernames stored.
  const rows = await db.$queryRaw<{ count: number; expiresAt: Date }[]>`
    INSERT INTO "RateLimit" ("key", "count", "expiresAt") VALUES (${key}, 1, ${expires})
    ON CONFLICT ("key") DO UPDATE SET
      "count" = LEAST("RateLimit"."count" + 1, ${limit + 1})
    RETURNING "count", "expiresAt"`;
  return {
    allowed: rows[0].count <= limit,
    retryAfter: Math.max(
      1,
      Math.ceil((rows[0].expiresAt.getTime() - Date.now()) / 1000),
    ),
  };
}
