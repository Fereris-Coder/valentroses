import { exigirRol, TODOS } from "@/lib/auth";
import { query } from "@/lib/db";
import { json } from "@/lib/http";

export async function GET(req: Request) {
  const s = await exigirRol(req, TODOS);
  if (s instanceof Response) return s;
  const { rows } = await query("SELECT id, codigo, nombre FROM plagas ORDER BY nombre");
  return json({ plagas: rows, niveles: [0, 1, 2, 3, 4] });
}
