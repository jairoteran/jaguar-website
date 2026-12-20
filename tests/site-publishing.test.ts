import test from "node:test";
import assert from "node:assert/strict";
import { siteOrigin } from "../src/lib/site-origin";
import { parsePrivacy } from "../src/lib/privacy-preferences";
test("publishing URLs exclude HTTP, credentials, paths and query strings", () => {
  assert.equal(siteOrigin("https://jaguar.test"), "https://jaguar.test");
  for (const value of [
    "",
    "invalid",
    "http://jaguar.test",
    "https://user:password@jaguar.test",
    "https://jaguar.test/path",
    "https://jaguar.test/?email=a",
    "https://jaguar.test/#contacto",
  ])
    assert.equal(siteOrigin(value), undefined);
});
test("expired, malformed or incomplete privacy choices do not authorize analytics", () => {
  for (const value of [
    null,
    "invalid",
    "{}",
    JSON.stringify({ maps: true, analytics: true, expires: Date.now() - 1000 }),
    JSON.stringify({
      maps: true,
      analytics: "true",
      expires: Date.now() + 10000,
    }),
  ])
    assert.equal(parsePrivacy(value), null);
  const future = Date.now() + 10000;
  assert.deepEqual(
    parsePrivacy(
      JSON.stringify({ maps: false, analytics: false, expires: future }),
    ),
    { maps: false, analytics: false, expires: future },
  );
});
