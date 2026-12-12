import { z } from "zod";
import { exigirRol } from "@/lib/auth";
import { query } from "@/lib/db";
import { json, validationError } from "@/lib/http";

const Filtros = z.object({
  bloque: z.string().regex(/^[A-Za-z0-9]{1,10}$/).optional(),
  desde: z.string().datetime({ offset: true }).optional(),
  limite: z.coerce.number().int().min(1).max(500).default(100),
});

export async function GET(req: Request) {
  const s = await exigirRol(req, ["supervisor", "administrador"]);
  if (s instanceof Response) return s;

  const params = Object.fromEntries(new URL(req.url).searchParams);
  const f = Filtros.safeParse(params);
  if (!f.success) return validationError(f.error);

  const { rows } = await query(
    `SELECT i.id, b.codigo AS bloque, n.codigo AS nave, c.codigo AS cama, q.codigo AS cuadro,
            p.codigo AS plaga, i.nivel, i.latitud, i.longitud, i.observacion, i.registrado_en, i.sincronizado_en
       FROM inspecciones i
       JOIN cuadros q ON q.id = i.cuadro_id
       JOIN camas c ON c.id = q.cama_id
       JOIN naves n ON n.id = c.nave_id
       JOIN bloques b ON b.id = n.bloque_id
       JOIN plagas p ON p.id = i.plaga_id
      WHERE ($1::text IS NULL OR b.codigo = $1)
        AND ($2::timestamptz IS NULL OR i.registrado_en >= $2)
      ORDER BY i.registrado_en DESC
      LIMIT $3`,
    [f.data.bloque ?? null, f.data.desde ?? null, f.data.limite]
  );
  return json({ inspecciones: rows });
}
