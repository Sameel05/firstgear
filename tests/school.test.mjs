import { test } from "node:test";
import assert from "node:assert/strict";
import { seed, date, act, left, slot } from "../lib/school.js";
test("duplicate lesson refused", () => {
  let s = seed();
  assert.equal(slot(s, 0, date(1), 8, "Practical"), undefined);
});
test("replacement preserves lesson balance", () => {
  let s = seed(),
    n = left(s, 0);
  act(s, { op: "off", k: 6, form: { reason: "engine" } });
  assert.equal(s.jobs[0].status, "Reassign");
  act(s, { op: "recover", k: 0 });
  assert.notEqual(s.jobs[0].v, 6);
  assert.equal(left(s, 0), n);
});
test("school cancellation releases credit exactly once", () => {
  let s = seed();
  let a = { op: "cancel", school: true, k: 0 };
  act(s, a);
  assert.equal(left(s, 0), 8);
  assert.throws(() => act(s, a));
});
test("partial payments respect outstanding balance", () => {
  let s = seed(),
    a = { op: "pay", i: 0, form: { amount: 3000, method: "Cash" } };
  act(s, a);
  assert.equal(s.people[0].paid, 8250);
  assert.throws(() => act(s, a));
});
test("free trial costs nothing", () => {
  let s = seed(),
    a = {
      op: "join",
      i: -1,
      kind: "Trial",
      form: { name: "Demo", phone: "0000000000", c: 1, woman: true },
      d: date(2),
      h: 7,
    };
  act(s, a);
  assert.equal(s.people.at(-1).fee, 0);
  assert.equal(left(s, 5), 0);
  assert.throws(() => act(s, a));
});
test("guardian consent", () => {
  let s = seed(),
    a = { op: "sim", form: { event: "Parent" } };
  assert.throws(() => act(s, a));
  act(s, { op: "consent", i: 0 });
  act(s, a);
  assert.match(s.logs.join(" "), /parent summary/);
});
test("RTO waiting window", () => {
  assert.throws(() =>
    act(seed(), {
      op: "rto",
      i: 0,
      form: { ll: date(), testDate: date(20), expiry: date(150) },
    }),
  );
});
