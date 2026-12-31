import type { PoolClient } from "pg";
import { apply, findApplication, holdsSeat, newRef, seatsNeeded, setStage, type NewApplication } from "./booking.ts";
import { hasDatabase, transaction } from "./db.ts";
import { SEED } from "./seed.ts";
import type { Application, Data, Package, Stage, Testimony, Trip } from "./types.ts";

export type Outcome = { ok: true } | { ok: false; error: string };
const fail = (error: string) => ({ ok: false as const, error });

const COLUMNS = `ref, trip_id AS "tripId", name, phone, email, island, room, needs, travellers, stage, note, created_at`;
const toApplication = ({ created_at, ...row }: Omit<Application, "createdAt"> & { created_at: Date }): Application => ({
  ...row,
  createdAt: created_at.toISOString(),
});

async function applications(db: PoolClient, tripId?: string): Promise<Application[]> {
  const { rows } = tripId
    ? await db.query(`SELECT ${COLUMNS} FROM applications WHERE trip_id = $1 ORDER BY created_at DESC`, [tripId])
    : await db.query(`SELECT ${COLUMNS} FROM applications ORDER BY created_at DESC`);
  return rows.map(toApplication);
}

/** Locks one trip until the transaction ends, so two people can never take the same slot. */
async function lockTrip(db: PoolClient, id: string): Promise<Data | null> {
  const { rows } = await db.query<{ data: Trip }>("SELECT data FROM trips WHERE id = $1 FOR UPDATE", [id]);
  if (!rows.length) return null;
  return { packages: [], testimonies: [], trips: [rows[0].data], applications: await applications(db, id) };
}

export const readAll = (): Promise<Data> =>
  transaction(async (db) => ({
    packages: (await db.query("SELECT data FROM packages ORDER BY position")).rows.map((r) => r.data as Package),
    trips: (await db.query("SELECT data FROM trips ORDER BY id")).rows.map((r) => r.data as Trip),
    testimonies: (await db.query("SELECT data FROM testimonies ORDER BY position DESC")).rows.map((r) => r.data as Testimony),
    applications: await applications(db),
  }));

/** What visitors may see: no applications, only how many slots they hold on each trip. */
export function toPublic(data: Data): Data {
  const held = new Map<string, number>();
  for (const a of data.applications) if (holdsSeat(a.stage)) held.set(a.tripId, (held.get(a.tripId) ?? 0) + seatsNeeded(a));
  return { ...data, applications: [], trips: data.trips.map((t) => ({ ...t, taken: t.taken + (held.get(t.id) ?? 0) })) };
}

export const readPublic = async (): Promise<Data> => toPublic(hasDatabase() ? await readAll() : SEED);

/** The request id makes a repeated send, such as a retry on a weak connection, return the first application. */
export const createApplication = (input: NewApplication, requestId: string, now = new Date().toISOString()) =>
  transaction(async (db) => {
    const data = await lockTrip(db, input.tripId);
    if (!data) return fail("This trip is no longer taking applications. Please choose another trip.");
    const trip = data.trips[0].name;
    const sent = await db.query<{ ref: string; stage: Stage }>("SELECT ref, stage FROM applications WHERE request_id = $1", [requestId]);
    if (sent.rows.length) return { ok: true as const, ...sent.rows[0], trip };
    const result = apply(data, input, newRef(), now);
    if (!result.ok) return result;
    const a = result.application;
    await db.query(
      `INSERT INTO applications (ref, request_id, trip_id, name, phone, email, island, room, needs, travellers, stage, note, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)`,
      [a.ref, requestId, a.tripId, a.name, a.phone, a.email, a.island, a.room, a.needs, JSON.stringify(a.travellers), a.stage, a.note, a.createdAt],
    );
    return { ok: true as const, ref: a.ref, stage: a.stage, trip };
  });

export type Tracked = Pick<Application, "name" | "stage" | "note" | "createdAt"> & { travellers: number; trip: Trip };

export const trackApplication = (ref: string, phone: string): Promise<Tracked | null> =>
  transaction(async (db) => {
    const { rows } = await db.query(`SELECT ${COLUMNS} FROM applications WHERE ref = $1`, [ref.trim().toUpperCase()]);
    const a = findApplication({ ...SEED, applications: rows.map(toApplication) }, ref, phone);
    if (!a) return null;
    const trip = (await db.query<{ data: Trip }>("SELECT data FROM trips WHERE id = $1", [a.tripId])).rows[0].data;
    return { name: a.name, stage: a.stage, note: a.note, createdAt: a.createdAt, travellers: a.travellers.length, trip };
  });

export const changeStage = (ref: string, stage: Stage): Promise<Outcome> =>
  transaction(async (db) => {
    const { rows } = await db.query<{ trip_id: string }>("SELECT trip_id FROM applications WHERE ref = $1", [ref]);
    const data = rows.length ? await lockTrip(db, rows[0].trip_id) : null;
    if (!data) return fail("That application could not be found.");
    const result = setStage(data, ref, stage);
    if (!result.ok) return result;
    await db.query("UPDATE applications SET stage = $2 WHERE ref = $1", [ref, stage]);
    return { ok: true };
  });

export const changeNote = (ref: string, note: string): Promise<Outcome> =>
  transaction(async (db) => {
    const { rowCount } = await db.query("UPDATE applications SET note = $2 WHERE ref = $1", [ref, note]);
    return rowCount ? { ok: true } : fail("That application could not be found.");
  });

/** Only cancelled applications can be deleted, so one click never removes an active customer. */
export const deleteApplication = (ref: string): Promise<Outcome> =>
  transaction(async (db) => {
    const { rowCount } = await db.query("DELETE FROM applications WHERE ref = $1 AND stage = 'cancelled'", [ref]);
    return rowCount ? { ok: true } : fail("Only a cancelled application can be deleted.");
  });

export const saveTrip = (trip: Trip): Promise<Outcome> =>
  transaction(async (db) => {
    const current = await lockTrip(db, trip.id);
    if (current) {
      const held = current.applications.filter((a) => holdsSeat(a.stage)).reduce((n, a) => n + seatsNeeded(a), 0);
      if (trip.seats < trip.taken + held)
        return fail(`${trip.taken + held} slots are already taken (${held} from website applications), so the total cannot be lower than that.`);
    }
    const pack = await db.query("SELECT 1 FROM packages WHERE id = $1 FOR SHARE", [trip.packageId]);
    if (!pack.rowCount) return fail("Please choose a package.");
    await db.query(
      "INSERT INTO trips (id, package_id, data) VALUES ($1, $2, $3) ON CONFLICT (id) DO UPDATE SET package_id = $2, data = $3",
      [trip.id, trip.packageId, trip],
    );
    return { ok: true };
  });

export const deleteTrip = (id: string): Promise<Outcome> =>
  transaction(async (db) => {
    const data = await lockTrip(db, id);
    if (data?.applications.length)
      return fail("This trip has applications, so it cannot be deleted. Close it to applications instead, or cancel and delete its applications first.");
    await db.query("DELETE FROM trips WHERE id = $1", [id]);
    return { ok: true };
  });

export const savePackage = (pack: Package): Promise<Outcome> =>
  transaction(async (db) => {
    await db.query("INSERT INTO packages (id, data) VALUES ($1, $2) ON CONFLICT (id) DO UPDATE SET data = $2", [pack.id, pack]);
    return { ok: true };
  });

export const deletePackage = (id: string): Promise<Outcome> =>
  transaction(async (db) => {
    await db.query("SELECT 1 FROM packages WHERE id = $1 FOR UPDATE", [id]);
    const used = await db.query("SELECT 1 FROM trips WHERE package_id = $1 LIMIT 1", [id]);
    if (used.rowCount) return fail("This package still has trips. Move them to another package or delete them first.");
    await db.query("DELETE FROM packages WHERE id = $1", [id]);
    return { ok: true };
  });

export const addTestimony = (t: Testimony): Promise<Outcome> =>
  transaction(async (db) => {
    await db.query("INSERT INTO testimonies (id, data) VALUES ($1, $2)", [t.id, t]);
    return { ok: true };
  });

export const deleteTestimony = (id: string): Promise<Outcome> =>
  transaction(async (db) => {
    await db.query("DELETE FROM testimonies WHERE id = $1", [id]);
    return { ok: true };
  });

/** Remembers whether the last email alert went out, so the staff page can warn when they stop. */
export const saveAlertError = (error: string) =>
  transaction(async (db) => {
    await db.query("INSERT INTO meta VALUES ('alert_error', $1) ON CONFLICT (key) DO UPDATE SET value = $1", [error]);
  });

export const lastAlertFailed = (): Promise<boolean> =>
  transaction(async (db) => (await db.query("SELECT 1 FROM meta WHERE key = 'alert_error' AND value <> ''")).rowCount! > 0);

/** Counts one attempt and says whether it is within the limit for this window. */
export const allowAttempt = (key: string, limit: number, minutes: number): Promise<boolean> =>
  transaction(async (db) => {
    await db.query("DELETE FROM attempts WHERE key <> $1 AND resets_at < now() - interval '1 day'", [key]);
    const { rows } = await db.query<{ count: number }>(
      `INSERT INTO attempts VALUES ($1, 1, now() + make_interval(mins => $2))
       ON CONFLICT (key) DO UPDATE SET
         count = CASE WHEN attempts.resets_at < now() THEN 1 ELSE attempts.count + 1 END,
         resets_at = CASE WHEN attempts.resets_at < now() THEN excluded.resets_at ELSE attempts.resets_at END
       RETURNING count`,
      [key, minutes],
    );
    return rows[0].count <= limit;
  });

export const clearAttempts = (key: string) =>
  transaction(async (db) => {
    await db.query("DELETE FROM attempts WHERE key = $1", [key]);
  });
