// Levanta un PostgreSQL real y efímero para las pruebas (sin Docker).
import EmbeddedPostgres from "embedded-postgres";
import { chmodSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import pg from "pg";
import { migrate, seed } from "../scripts/db-tools.mjs";

const PORT = 54329;

export default async function setup() {
  if (process.env.TEST_DATABASE_URL) {
    process.env.DATABASE_URL = process.env.TEST_DATABASE_URL;
  } else {
    const dir = mkdtempSync(join(tmpdir(), "vr-pg-"));
    chmodSync(dir, 0o777); // si se ejecuta como root, Postgres corre con otro usuario
    const db = new EmbeddedPostgres({ databaseDir: join(dir, "data"), port: PORT, user: "postgres", password: "postgres", persistent: false, onLog: () => {}, onError: () => {} });
    await db.initialise();
    await db.start();
    await db.createDatabase("valentroses_test");
    process.env.DATABASE_URL = `postgresql://postgres:postgres@localhost:${PORT}/valentroses_test`;
    globalThis.__vrTeardown = async () => {
      await db.stop();
      rmSync(dir, { recursive: true, force: true });
    };
  }
  const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  await migrate(client);
  await seed(client);
  await client.end();
  return async () => globalThis.__vrTeardown?.();
}

declare global {
  var __vrTeardown: (() => Promise<void>) | undefined;
}
