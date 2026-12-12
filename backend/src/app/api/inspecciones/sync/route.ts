import { z } from "zod";
import { exigirRol } from "@/lib/auth";
import { auditar, query } from "@/lib/db";
import { invalidarKpi } from "@/lib/cache-kpi";
import { clientIp, error, json, readJson, validationError } from "@/lib/http";

const MAX_LOTE = 200;

const Inspeccion = z.object({
  id: z.string().uuid(),
  cuadroId: z.number().int().positive(),
  plagaId: z.number().int().positive(),
  nivel: z.number().int().min(0).max(4),
  latitud: z.number().min(-90).max(90),
  longitud: z.number().min(-180).max(180),
  observacion: z.string().trim().max(500).optional(),
  registradoEn: z.string().datetime({ offset: true }),
});

const Lote = z.object({ inspecciones: z.array(Inspeccion).min(1).max(MAX_LOTE) });

export async function POST(req: Request) {
  const s = await exigirRol(req, ["monitoreador", "supervisor", "administrador"]);
  if (s instanceof Response) return s;

  const body = await readJson(req);
  if (body instanceof Response) return body;
  const parsed = Lote.safeParse(body);
  if (!parsed.success) return validationError(parsed.error);

  const lote = parsed.data.inspecciones;
  const ahora = Date.now();
  if (lote.some((i) => Date.parse(i.registradoEn) > ahora + 5 * 60_000)) {
    return error(400, "Hay inspecciones con fecha futura");
  }

  // Una sola sentencia con arreglos: un viaje a la base y todo o nada.
  // Se usa el pool directamente (sin reservar un cliente) para que la auditoría
  // no quede esperando una conexión libre cuando hay muchos lotes a la vez.
  let insertadas: number;
  try {
    const { rowCount } = await query(
      `INSERT INTO inspecciones (id, cuadro_id, plaga_id, nivel, latitud, longitud, observacion, registrado_en, usuario_id)
       SELECT t.id, t.cuadro_id, t.plaga_id, t.nivel, t.latitud, t.longitud, t.observacion, t.registrado_en, $9
         FROM unnest($1::uuid[], $2::int[], $3::int[], $4::smallint[], $5::float8[], $6::float8[], $7::text[], $8::timestamptz[])
              AS t(id, cuadro_id, plaga_id, nivel, latitud, longitud, observacion, registrado_en)
       ON CONFLICT (id) DO NOTHING`,
      [
        lote.map((i) => i.id),
        lote.map((i) => i.cuadroId),
        lote.map((i) => i.plagaId),
        lote.map((i) => i.nivel),
        lote.map((i) => i.latitud),
        lote.map((i) => i.longitud),
        lote.map((i) => i.observacion ?? null),
        lote.map((i) => i.registradoEn),
        s.id,
      ]
    );
    insertadas = rowCount ?? 0;
    if (insertadas > 0) invalidarKpi();
  } catch (e) {
    if ((e as { code?: string }).code === "23503") {
      return error(422, "El lote referencia un cuadro o una plaga que no existe; no se guardó nada");
    }
    throw e;
  }
  await auditar(s.id, "sync_inspecciones", { recibidas: lote.length, insertadas }, clientIp(req));
  return json({ recibidas: lote.length, insertadas, duplicadas: lote.length - insertadas });
}
