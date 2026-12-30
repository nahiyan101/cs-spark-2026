import { setupDatabase, type Run } from "./schema";

// With DATABASE_URL set, the app uses that Postgres server. Without it (local
// development and tests), it uses PGlite: Postgres running inside Node, saved
// in the .data folder. The SQL is the same for both.

type Database = {
  query: Run;
  /** Runs all steps together: either everything is saved, or nothing. */
  transaction: (work: (run: Run) => Promise<void>) => Promise<void>;
};

async function openServer(url: string): Promise<Database> {
  const { Pool } = await import("pg");
  const pool = new Pool({ connectionString: url, max: 5 });
  return {
    query: async (sql, params) => (await pool.query(sql, params)).rows,
    transaction: async (work) => {
      const client = await pool.connect();
      try {
        await client.query("begin");
        await work(async (sql, params) => (await client.query(sql, params)).rows);
        await client.query("commit");
      } catch (error) {
        await client.query("rollback");
        throw error;
      } finally {
        client.release();
      }
    },
  };
}

async function openLocal(): Promise<Database> {
  const { PGlite } = await import("@electric-sql/pglite");
  const { mkdir } = await import("node:fs/promises");
  const folder = process.env.PGLITE_DIR ?? ".data/pglite";
  if (!folder.startsWith("memory://")) await mkdir(folder, { recursive: true });
  const local = new PGlite(folder);
  return {
    query: async <T>(sql: string, params?: unknown[]) => (await local.query<T>(sql, params)).rows,
    transaction: (work) =>
      local.transaction((tx) =>
        work(async <T>(sql: string, params?: unknown[]) => (await tx.query<T>(sql, params)).rows),
      ),
  };
}

async function open(): Promise<Database> {
  const url = process.env.DATABASE_URL;
  if (!url && process.env.VERCEL) {
    throw new Error("DATABASE_URL is not set. Connect a Postgres database.");
  }
  const database = await (url ? openServer(url) : openLocal());
  await database.transaction(setupDatabase);
  return database;
}

// Kept on globalThis so that hot reload in development reuses the connection.
const store = globalThis as typeof globalThis & { database?: Promise<Database> };

function getDatabase(): Promise<Database> {
  store.database ??= open().catch((error) => {
    store.database = undefined; // let the next request try again
    throw error;
  });
  return store.database;
}

export const query: Run = async <T>(sql: string, params?: unknown[]) =>
  (await getDatabase()).query<T>(sql, params);

export const transaction: Database["transaction"] = async (work) =>
  (await getDatabase()).transaction(work);
