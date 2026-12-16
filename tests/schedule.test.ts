import test from "node:test";
import assert from "node:assert/strict";
import { slotsFor } from "../src/lib/schedule";

test("Monday–Thursday start at 09:30 and finish appointments by 19:30", () => {
  for (const date of ["2030-01-07", "2030-01-08", "2030-01-09", "2030-01-10"]) {
    const slots = slotsFor(date, 30);
    assert.equal(slots[0], "09:30");
    assert.equal(slots.at(-1), "19:00");
    assert.equal(slotsFor(date, 45).at(-1), "18:30");
  }
});
test("Friday and Saturday start at 10:00 and finish appointments by 20:00", () => {
  for (const date of ["2030-01-11", "2030-01-12"]) {
    assert.equal(slotsFor(date, 30)[0], "10:00");
    assert.equal(slotsFor(date, 30).at(-1), "19:30");
    assert.equal(slotsFor(date, 45).at(-1), "19:00");
  }
});
test("Sunday remains closed and invalid dates do not offer times", () => {
  assert.deepEqual(slotsFor("2030-01-13", 30), []);
  assert.deepEqual(slotsFor("2030-02-30", 30), []);
});
