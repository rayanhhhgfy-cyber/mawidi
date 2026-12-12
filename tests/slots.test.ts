import { test } from "node:test";
import assert from "node:assert/strict";
import { computeSlots, isFree, pickStaff, overlaps } from "../src/lib/slots";

const base = { openMin: 540, closeMin: 1020, closed: false, durationMin: 60, busy: [], staffIds: ["a", "b"], staffId: null };

test("empty day yields slots every 30min that fit before close", () => {
  const s = computeSlots(base);
  assert.equal(s[0], 540);
  assert.equal(s[s.length - 1], 960);
  assert.equal(s.length, 15);
});
test("closed day yields nothing", () => {
  assert.deepEqual(computeSlots({ ...base, closed: true }), []);
});
test("service longer than the day yields nothing", () => {
  assert.deepEqual(computeSlots({ ...base, durationMin: 999 }), []);
});
test("overlap detection is half-open", () => {
  assert.equal(overlaps(540, 600, 600, 660), false);
  assert.equal(overlaps(540, 601, 600, 660), true);
});
test("specific staff busy blocks only that staff", () => {
  const busy = [{ startMin: 600, endMin: 660, staffId: "a" }];
  assert.equal(isFree(busy, ["a", "b"], "a", 600, 660), false);
  assert.equal(isFree(busy, ["a", "b"], "b", 600, 660), true);
  assert.equal(isFree(busy, ["a", "b"], null, 600, 660), true);
});
test("any-staff blocked when every staff member is busy", () => {
  const busy = [
    { startMin: 600, endMin: 660, staffId: "a" },
    { startMin: 600, endMin: 660, staffId: "b" },
  ];
  const s = computeSlots({ ...base, busy });
  assert.ok(!s.includes(600));
  assert.ok(!s.includes(570)); // 570-630 overlaps both
  assert.ok(s.includes(660));
});
test("pickStaff returns the free member, null when all busy", () => {
  const busy = [{ startMin: 600, endMin: 660, staffId: "a" }];
  assert.equal(pickStaff(busy, ["a", "b"], 600, 660), "b");
  assert.equal(pickStaff([...busy, { startMin: 600, endMin: 660, staffId: "b" }], ["a", "b"], 600, 660), null);
});
test("today: past slots are excluded", () => {
  const s = computeSlots({ ...base, nowMin: 700 });
  assert.ok(s.every((x) => x > 700));
});
test("cancelled booking frees the slot again", () => {
  const busy = [{ startMin: 600, endMin: 660, staffId: "a" }, { startMin: 600, endMin: 660, staffId: "b" }];
  assert.ok(!computeSlots({ ...base, busy }).includes(600));
  assert.ok(computeSlots({ ...base, busy: [] }).includes(600));
});
test("45-minute service steps correctly", () => {
  const s = computeSlots({ ...base, durationMin: 45, stepMin: 15 });
  assert.equal(s[s.length - 1], 975);
});
