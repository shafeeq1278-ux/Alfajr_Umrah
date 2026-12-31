import assert from "node:assert/strict";
import { test } from "node:test";
import { apply, findApplication, newRef, seatsLeft, setStage, type NewApplication } from "../lib/booking.ts";
import { SEED } from "../lib/seed.ts";
import type { Data, Traveller } from "../lib/types.ts";

const NOW = "2027-01-01T08:00:00.000Z";
const people = (n: number, age: Traveller["age"] = "adult") => Array.from({ length: n }, (_, i) => ({ name: `P${i}`, age }));
const input = (travellers: Traveller[], tripId = "ramadan-2027"): NewApplication => ({
  tripId, name: "A", phone: "+960 777-1234", email: "", island: "", room: "", needs: "", travellers,
});
const trip = (d: Data, id = "ramadan-2027") => d.trips.find((t) => t.id === id)!;
const must = (r: ReturnType<typeof apply>) => {
  assert.ok(r.ok);
  return r;
};

test("an application holds slots, and a group that does not fit joins the waiting list", () => {
  assert.equal(seatsLeft(SEED, trip(SEED)), 2);
  const a = must(apply(SEED, input(people(2)), "AF-1", NOW));
  assert.equal(a.application.stage, "received");
  assert.equal(seatsLeft(a.data, trip(a.data)), 0);
  const b = must(apply(a.data, input(people(1)), "AF-2", NOW));
  assert.equal(b.application.stage, "waitlist");
  assert.equal(seatsLeft(b.data, trip(b.data)), 0);
});

test("a waiting application can only move up when slots are free", () => {
  const a = must(apply(SEED, input(people(2)), "AF-1", NOW));
  const b = must(apply(a.data, input(people(2)), "AF-2", NOW));
  assert.equal(setStage(b.data, "AF-2", "confirmed").ok, false);
  const freed = must(setStage(b.data, "AF-1", "cancelled"));
  assert.equal(must(setStage(freed.data, "AF-2", "confirmed")).application.stage, "confirmed");
});

test("infants do not use a slot, and cannot travel alone", () => {
  const a = must(apply(SEED, input([...people(2), ...people(1, "infant")]), "AF-1", NOW));
  assert.equal(a.application.stage, "received");
  assert.equal(apply(SEED, input(people(1, "infant")), "AF-1", NOW).ok, false);
});

test("completed, unknown and departed trips refuse applications", () => {
  assert.equal(apply(SEED, input(people(1), "june-2026"), "AF-1", NOW).ok, false);
  assert.equal(apply(SEED, input(people(1), "nope"), "AF-1", NOW).ok, false);
  assert.equal(apply(SEED, input(people(1)), "AF-1", "2027-02-12T00:00:00.000Z").ok, false);
});

test("tracking needs the reference and the matching phone number", () => {
  const { data } = must(apply(SEED, input(people(1)), "AF-ABC234", NOW));
  assert.ok(findApplication(data, " af-abc234 ", "7771234"));
  assert.ok(findApplication(data, "AF-ABC234", "009607771234"));
  assert.equal(findApplication(data, "AF-ABC234", "7771235"), undefined);
  assert.equal(findApplication(data, "AF-ABC234", ""), undefined);
});

test("references use only unambiguous characters", () => {
  for (let i = 0; i < 200; i++) assert.match(newRef(), /^AF-[A-HJKMNP-Z2-9]{6}$/);
});
