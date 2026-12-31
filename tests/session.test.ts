import assert from "node:assert/strict";
import { test } from "node:test";
import { passwordMatches, sessionIsValid, signSession } from "../lib/session.ts";
import { cleanApplication, cleanTrip } from "../lib/validate.ts";
import { SEED } from "../lib/seed.ts";

const PASSWORD = "a long staff password";

test("a session works until it expires, and ends when the password changes", () => {
  const token = signSession(PASSWORD, 0);
  assert.equal(sessionIsValid(token, PASSWORD, 1000), true);
  assert.equal(sessionIsValid(token, PASSWORD, 12 * 36e5), false);
  assert.equal(sessionIsValid(token, "another staff password", 1000), false);
});

test("forged, missing and unconfigured sessions are refused", () => {
  const [, signature] = signSession(PASSWORD, 0).split(".");
  assert.equal(sessionIsValid(`${Number.MAX_SAFE_INTEGER}.${signature}`, PASSWORD, 1000), false);
  for (const bad of [undefined, "", ".", "abc", "NaN.x", `${signSession(PASSWORD, 0)}.x`]) assert.equal(sessionIsValid(bad, PASSWORD, 1000), false);
  assert.equal(sessionIsValid(signSession("", 0), "", 1000), false);
  assert.equal(passwordMatches("", ""), false);
  assert.equal(passwordMatches("short", "short"), false);
  assert.equal(passwordMatches(PASSWORD, PASSWORD), true);
  assert.equal(passwordMatches("wrong", PASSWORD), false);
});

test("the server checks an application again", () => {
  const good = { tripId: "t", name: " Aisha ", phone: "7771234", email: "", island: "Malé", room: "Family room", needs: "", travellers: [{ name: "Aisha", age: "adult" }], stage: "confirmed" };
  const clean = cleanApplication(good);
  assert.ok(typeof clean !== "string");
  assert.equal(clean.name, "Aisha");
  assert.equal("stage" in clean, false);
  const bad = [null, "x", {}, { ...good, phone: "123" }, { ...good, email: "nope" }, { ...good, room: "Suite" }, { ...good, travellers: [] },
    { ...good, travellers: [{ name: "A", age: "vip" }] }, { ...good, travellers: Array(11).fill(good.travellers[0]) }];
  for (const b of bad) assert.equal(typeof cleanApplication(b), "string");
});

test("a saved trip stops being a sample, and bad trips are refused", () => {
  const trip = SEED.trips[0];
  const clean = cleanTrip(trip);
  assert.ok(typeof clean !== "string");
  assert.equal(clean.sample, undefined);
  for (const b of [{ ...trip, end: trip.start }, { ...trip, seats: -1 }, { ...trip, price: 1.5 }, { ...trip, start: "2027-02-31" }, { ...trip, state: "x" }, { ...trip, taken: 999 }])
    assert.equal(typeof cleanTrip(b), "string");
});
