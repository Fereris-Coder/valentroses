import { exigirRol } from "@/lib/auth";
import { query } from "@/lib/db";
import { json } from "@/lib/http";

// Indicadores para el tablero del supervisor (últimos 7 días).
// Se guardan 30 s en memoria: el tablero se refresca a menudo y el cálculo recorre toda la semana.
const CACHE_MS = Number(process.env.KPI_CACHE_MS ?? 30_000);
let cache: { hasta: number; datos: unknown } | null = null;

export async function GET(req: Request) {
  const s = await exigirRol(req, ["supervisor", "administrador"]);
  if (s instanceof Response) return s;
  if (cache && Date.now() < cache.hasta) return json(cache.datos);

  const [resumen, porPlaga] = await Promise.all([
    query<{ total: string; focos_altos: string; minutos_hasta_sync: string | null }>(
      `SELECT count(*) AS total,
              count(*) FILTER (WHERE nivel >= 3) AS focos_altos,
              round(avg(extract(epoch FROM (sincronizado_en - registrado_en)) / 60)::numeric, 1) AS minutos_hasta_sync
         FROM inspecciones
        WHERE registrado_en >= now() - interval '7 days'`
    ),
    query(
      `SELECT p.codigo AS plaga, count(i.id)::int AS inspecciones, coalesce(round(avg(i.nivel)::numeric, 2), 0) AS nivel_promedio
         FROM plagas p
         LEFT JOIN inspecciones i ON i.plaga_id = p.id AND i.registrado_en >= now() - interval '7 days'
        GROUP BY p.codigo ORDER BY p.codigo`
    ),
  ]);

  const r = resumen.rows[0];
  const datos = {
    periodoDias: 7,
    totalInspecciones: Number(r.total),
    focosNivelAlto: Number(r.focos_altos),
    minutosPromedioHastaSincronizar: r.minutos_hasta_sync === null ? null : Number(r.minutos_hasta_sync),
    porPlaga: porPlaga.rows,
  };
  cache = { hasta: Date.now() + CACHE_MS, datos };
  return json(datos);
}
