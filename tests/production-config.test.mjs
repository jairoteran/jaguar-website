import test from "node:test";
import assert from "node:assert/strict";
import { productionErrors } from "../scripts/check-env.mjs";
const base = {
  SESSION_SECRET: "a".repeat(64),
  APP_ORIGIN: "https://jaguar.test",
  DATABASE_URL: "postgresql://app:long-test-password@db/jaguar",
  BOOKINGS_ENABLED: "false",
};
test("allows a configured public site while booking is disabled", () =>
  assert.deepEqual(productionErrors(base), []));
test("rejects missing/placeholder secrets and HTTP origins", () => {
  assert.ok(
    productionErrors({ ...base, SESSION_SECRET: "replace-this" }).length,
  );
  assert.ok(
    productionErrors({ ...base, APP_ORIGIN: "http://jaguar.test" }).length,
  );
  assert.ok(
    productionErrors({ ...base, APP_ORIGIN: "https://jaguar.test/path" })
      .length,
  );
});
test("cannot accidentally enable bookings with only one flag", () => {
  assert.ok(productionErrors({ ...base, BOOKINGS_ENABLED: "true" }).length);
  assert.ok(
    productionErrors({
      ...base,
      BOOKINGS_ENABLED: "true",
      BOOKING_CONFIGURATION_READY: "true",
    }).length,
  );
});
test("rejects ambiguous boolean settings", () =>
  assert.ok(productionErrors({ ...base, TRUST_PROXY: "yes" }).length));
