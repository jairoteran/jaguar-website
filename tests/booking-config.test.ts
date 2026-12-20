import test from "node:test";
import assert from "node:assert/strict";
import { bookingsEnabled } from "../src/lib/booking-config";

test("public APIs stay in demonstration until both flags and delivery settings are ready", () => {
  const names = [
    "BOOKINGS_ENABLED",
    "BOOKING_CONFIGURATION_READY",
    "DATABASE_URL",
    "SESSION_SECRET",
    "APP_ORIGIN",
    "SMTP_HOST",
    "SMTP_FROM",
    "SMTP_USER",
    "SMTP_PASSWORD",
    "SMTP_PORT",
  ];
  const saved = Object.fromEntries(
    names.map((name) => [name, process.env[name]]),
  );
  try {
    for (const name of names) delete process.env[name];
    process.env.BOOKINGS_ENABLED = "true";
    process.env.BOOKING_CONFIGURATION_READY = "true";
    process.env.DATABASE_URL = "postgresql://test:test@db/jaguar";
    process.env.SESSION_SECRET = "test-secret";
    process.env.APP_ORIGIN = "https://jaguar.test";
    assert.equal(bookingsEnabled(), false);
    Object.assign(process.env, {
      SMTP_HOST: "smtp.test",
      SMTP_FROM: "test@jaguar.test",
      SMTP_USER: "test",
      SMTP_PASSWORD: "test",
      SMTP_PORT: "587",
    });
    assert.equal(bookingsEnabled(), true);
    process.env.BOOKING_CONFIGURATION_READY = "false";
    assert.equal(bookingsEnabled(), false);
  } finally {
    for (const name of names) {
      if (saved[name] === undefined) delete process.env[name];
      else process.env[name] = saved[name];
    }
  }
});
