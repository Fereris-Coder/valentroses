import { exigirRol, TODOS } from "@/lib/auth";
import { query } from "@/lib/db";
import { json } from "@/lib/http";

type Fila = { cuadro_id: number; cuadro: string; cama: string; nave: string; bloque: string };

// Lista plana (una fila por cuadro): ligera para guardarla en SQLite en el teléfono.
export async function GET(req: Request) {
  const s = await exigirRol(req, TODOS);
  if (s instanceof Response) return s;
  const { rows } = await query<Fila>(
    `SELECT q.id AS cuadro_id, q.codigo AS cuadro, c.codigo AS cama, n.codigo AS nave, b.codigo AS bloque
       FROM cuadros q
       JOIN camas c ON c.id = q.cama_id
       JOIN naves n ON n.id = c.nave_id
       JOIN bloques b ON b.id = n.bloque_id
      ORDER BY b.codigo, n.codigo, c.codigo, q.codigo`
  );
  return json({ ubicaciones: rows });
}
