import { Pool } from "pg";

// Un solo pool por proceso; pocas conexiones porque la carga de una finca es baja.
const globalForPool = globalThis as unknown as { __vrPool?: Pool };

export function getPool(): Pool {
  if (!globalForPool.__vrPool) {
    globalForPool.__vrPool = new Pool({
      connectionString: process.env.DATABASE_URL,
      max: Number(process.env.DB_POOL_MAX ?? 5),
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 5_000,
    });
  }
  return globalForPool.__vrPool;
}

export async function query<T extends object = Record<string, unknown>>(text: string, params: unknown[] = []) {
  return getPool().query<T>(text, params);
}

export async function auditar(usuarioId: number | null, accion: string, detalle: unknown, ip: string | null) {
  try {
    await query("INSERT INTO auditoria (usuario_id, accion, detalle, ip) VALUES ($1, $2, $3, $4)", [
      usuarioId,
      accion,
      JSON.stringify(detalle ?? null),
      ip,
    ]);
  } catch {
    // La auditoría no debe tumbar la petición.
  }
}
