import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { after, test } from "node:test";
import type { NewApplication } from "../lib/booking.ts";
import type { Trip } from "../lib/types.ts";

// Runs only with TEST_DATABASE_URL. Point it at an EMPTY database, because the tests write to it.
const url = process.env.TEST_DATABASE_URL;
if (url) process.env.DATABASE_URL = url;
const skip = !url && "TEST_DATABASE_URL is not set";
const repo = await import("../lib/repo.ts");
const { closeDatabase } = await import("../lib/db.ts");
after(closeDatabase);

const NOW = "2027-01-01T08:00:00.000Z";
const input = (tripId: string, size = 1): NewApplication => ({
  tripId, name: "Aisha", phone: "+960 777-1234", email: "", island: "Malé", room: "Family room", needs: "",
  travellers: Array.from({ length: size }, (_, i) => ({ name: `P${i}`, age: "adult" })),
});
const send = async (tripId: string, size = 1, id: string = randomUUID()) => {
  const r = await repo.createApplication(input(tripId, size), id, NOW);
  assert.ok(r.ok);
  return r;
};
async function newTrip(seats: number): Promise<Trip> {
  const trip = { ...(await repo.readAll()).trips[0], id: `test-${randomUUID()}`, state: "open" as const, start: "2027-05-01", end: "2027-05-10", seats, taken: 0 };
  assert.deepEqual(await repo.saveTrip(trip), { ok: true });
  return trip;
}
const publicTrip = async (id: string) => (await repo.readPublic()).trips.find((t) => t.id === id)!;

test("a new database gets the samples once, even when many visitors arrive together", { skip }, async () => {
  const all = await Promise.all(Array.from({ length: 5 }, repo.readAll));
  assert.equal(all[4].packages.length, 3);
});

test("people applying at the same moment never overbook a trip", { skip }, async () => {
  const trip = await newTrip(3);
  const sent = await Promise.all(Array.from({ length: 12 }, () => send(trip.id)));
  assert.equal(sent.filter((r) => r.stage === "received").length, 3);
  assert.equal(sent.filter((r) => r.stage === "waitlist").length, 9);
  assert.equal((await publicTrip(trip.id)).taken, 3);
});

test("sending the same form twice makes one application", { skip }, async () => {
  const trip = await newTrip(5);
  const id = randomUUID();
  const [a, b] = await Promise.all([send(trip.id, 1, id), send(trip.id, 1, id)]);
  assert.equal(a.ref, b.ref);
  assert.equal((await publicTrip(trip.id)).taken, 1);
});

test("visitors never receive applications", { skip }, async () => {
  const data = await repo.readPublic();
  assert.deepEqual(data.applications, []);
  assert.equal(JSON.stringify(data).includes("777-1234"), false);
});

test("tracking shows progress only with the right phone number", { skip }, async () => {
  const trip = await newTrip(5);
  const { ref } = await send(trip.id, 2);
  assert.deepEqual(await repo.changeStage(ref, "visa"), { ok: true });
  assert.deepEqual(await repo.changeNote(ref, "Bring photos"), { ok: true });
  const found = await repo.trackApplication(ref.toLowerCase(), "7771234");
  assert.equal(found?.stage, "visa");
  assert.equal(found?.note, "Bring photos");
  assert.equal(found?.travellers, 2);
  assert.equal(await repo.trackApplication(ref, "7779999"), null);
});

test("staff changes keep the slots honest", { skip }, async () => {
  const trip = await newTrip(2);
  const first = await send(trip.id, 2);
  const waiting = await send(trip.id, 1);
  assert.equal((await repo.changeStage(waiting.ref, "confirmed")).ok, false);
  assert.equal((await repo.saveTrip({ ...trip, seats: 1 })).ok, false);
  assert.equal((await repo.deleteTrip(trip.id)).ok, false);
  assert.equal((await repo.deletePackage(trip.packageId)).ok, false);
  assert.equal((await repo.deleteApplication(first.ref)).ok, false);
  await repo.changeStage(first.ref, "cancelled");
  assert.deepEqual(await repo.changeStage(waiting.ref, "confirmed"), { ok: true });
  assert.deepEqual(await repo.deleteApplication(first.ref), { ok: true });
});

test("tries are limited, also when they arrive together", { skip }, async () => {
  const key = `test:${randomUUID()}`;
  const tries = await Promise.all(Array.from({ length: 8 }, () => repo.allowAttempt(key, 3, 15)));
  assert.equal(tries.filter(Boolean).length, 3);
  await repo.clearAttempts(key);
  assert.equal(await repo.allowAttempt(key, 3, 15), true);
});
