import { attachDatabasePool } from "@vercel/functions";
import { Pool, type PoolClient } from "pg";
import { SEED } from "./seed.ts";

const url = () => process.env.DATABASE_URL || process.env.POSTGRES_URL || "";
export const hasDatabase = () => url() !== "";

let pool: Pool | null = null;
let prepared: Promise<void> | null = null;

function getPool(): Pool {
  if (!pool) {
    pool = new Pool({ connectionString: url(), max: 5, connectionTimeoutMillis: 15_000 });
    pool.on("error", (e) => console.error("Idle database connection failed", e));
    attachDatabasePool(pool);
  }
  return pool;
}

async function run<T>(work: (db: PoolClient) => Promise<T>): Promise<T> {
  const db = await getPool().connect();
  let broken: Error | undefined;
  try {
    await db.query("BEGIN");
    const result = await work(db);
    await db.query("COMMIT");
    return result;
  } catch (e) {
    await db.query("ROLLBACK").catch((x: Error) => { broken = x; });
    throw e;
  } finally {
    db.release(broken);
  }
}

const SCHEMA = `
  CREATE TABLE IF NOT EXISTS meta (key text PRIMARY KEY, value text NOT NULL);
  CREATE TABLE IF NOT EXISTS packages (id text PRIMARY KEY, position serial, data jsonb NOT NULL);
  CREATE TABLE IF NOT EXISTS trips (id text PRIMARY KEY, package_id text NOT NULL REFERENCES packages, data jsonb NOT NULL);
  CREATE TABLE IF NOT EXISTS testimonies (id text PRIMARY KEY, position serial, data jsonb NOT NULL);
  CREATE TABLE IF NOT EXISTS applications (
    ref text PRIMARY KEY,
    request_id uuid NOT NULL UNIQUE,
    trip_id text NOT NULL REFERENCES trips,
    name text NOT NULL,
    phone text NOT NULL,
    email text NOT NULL,
    island text NOT NULL,
    room text NOT NULL,
    needs text NOT NULL,
    travellers jsonb NOT NULL,
    stage text NOT NULL,
    note text NOT NULL DEFAULT '',
    created_at timestamptz NOT NULL
  );
  CREATE INDEX IF NOT EXISTS applications_trip ON applications (trip_id);
  CREATE TABLE IF NOT EXISTS attempts (key text PRIMARY KEY, count integer NOT NULL, resets_at timestamptz NOT NULL);
`;

/** Creates the tables on first use, so nobody has to run a setup command. Samples are added only once. */
const prepare = () =>
  run(async (db) => {
    await db.query("SELECT pg_advisory_xact_lock(7310551)");
    await db.query(SCHEMA);
    const first = await db.query("INSERT INTO meta VALUES ('seeded', now()::text) ON CONFLICT DO NOTHING");
    if (!first.rowCount) return;
    for (const p of SEED.packages) await db.query("INSERT INTO packages (id, data) VALUES ($1, $2)", [p.id, p]);
    for (const t of SEED.trips) await db.query("INSERT INTO trips (id, package_id, data) VALUES ($1, $2, $3)", [t.id, t.packageId, t]);
    for (const t of SEED.testimonies) await db.query("INSERT INTO testimonies (id, data) VALUES ($1, $2)", [t.id, t]);
  });

/** Runs work in one transaction. */
export async function transaction<T>(work: (db: PoolClient) => Promise<T>): Promise<T> {
  prepared ??= prepare().catch((e) => {
    prepared = null;
    throw e;
  });
  await prepared;
  return run(work);
}

export async function closeDatabase() {
  await pool?.end();
  pool = prepared = null;
}
