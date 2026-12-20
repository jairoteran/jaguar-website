import test from "node:test";
import assert from "node:assert/strict";
import { readJsonBody } from "../src/lib/request-body";
test("reads small JSON and rejects malformed JSON", async () => {
  assert.deepEqual(
    await readJsonBody(
      new Request("https://test.local", {
        method: "POST",
        body: '{"name":"test"}',
      }),
    ),
    { name: "test" },
  );
  assert.equal(
    await readJsonBody(
      new Request("https://test.local", { method: "POST", body: "{" }),
    ),
    null,
  );
});
test("enforces body size even without Content-Length", async () => {
  await assert.rejects(
    readJsonBody(
      new Request("https://test.local", {
        method: "POST",
        body: "x".repeat(9000),
      }),
    ),
    /BODY_TOO_LARGE/,
  );
});
