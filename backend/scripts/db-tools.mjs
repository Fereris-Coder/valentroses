// Migraciones y datos de prueba. Uso: node scripts/db-tools.mjs [migrate|seed|all]
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";
import bcrypt from "bcryptjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

export async function migrate(client) {
  await client.query(
    "CREATE TABLE IF NOT EXISTS _migraciones (nombre TEXT PRIMARY KEY, aplicada_en TIMESTAMPTZ DEFAULT now())"
  );
  const dir = join(root, "db", "migrations");
  for (const file of readdirSync(dir).filter((f) => f.endsWith(".sql")).sort()) {
    const { rowCount } = await client.query("SELECT 1 FROM _migraciones WHERE nombre = $1", [file]);
    if (rowCount) continue;
    await client.query("BEGIN");
    try {
      await client.query(readFileSync(join(dir, file), "utf8"));
      await client.query("INSERT INTO _migraciones (nombre) VALUES ($1)", [file]);
      await client.query("COMMIT");
      console.log(`migración aplicada: ${file}`);
    } catch (e) {
      await client.query("ROLLBACK");
      throw e;
    }
  }
}

// Usuarios de desarrollo. Las claves salen de variables de entorno; los valores por defecto son SOLO para local.
export const usuariosDev = [
  { email: "admin@valentroses.local", nombre: "Administrador", rol: "administrador", env: "SEED_ADMIN_PASSWORD", def: "Admin#2026dev" },
  { email: "gerente@valentroses.local", nombre: "Gerencia", rol: "gerente", env: "SEED_GERENTE_PASSWORD", def: "Gerente#2026dev" },
  { email: "supervisor@valentroses.local", nombre: "Supervisor Agronómico", rol: "supervisor", env: "SEED_SUPERVISOR_PASSWORD", def: "Super#2026dev" },
  { email: "monitor@valentroses.local", nombre: "Monitoreador de Campo", rol: "monitoreador", env: "SEED_MONITOR_PASSWORD", def: "Monitor#2026dev" },
];

export async function seed(client) {
  await client.query(readFileSync(join(root, "db", "seed.sql"), "utf8"));
  for (const u of usuariosDev) {
    const hash = await bcrypt.hash(process.env[u.env] || u.def, 10);
    await client.query(
      `INSERT INTO usuarios (email, nombre, password_hash, rol) VALUES ($1, $2, $3, $4)
       ON CONFLICT (email) DO UPDATE SET password_hash = EXCLUDED.password_hash, rol = EXCLUDED.rol`,
      [u.email, u.nombre, hash, u.rol]
    );
  }
  console.log("datos de prueba cargados");
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const cmd = process.argv[2] || "all";
  if (!process.env.DATABASE_URL) {
    try { process.loadEnvFile(join(root, ".env")); } catch { /* sin .env */ }
  }
  const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  try {
    if (cmd === "migrate" || cmd === "all") await migrate(client);
    if (cmd === "seed" || cmd === "all") await seed(client);
  } finally {
    await client.end();
  }
}
