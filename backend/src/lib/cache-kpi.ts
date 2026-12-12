// Caché en memoria de los KPI. Se invalida cada vez que entran inspecciones nuevas.
let cache: { hasta: number; datos: unknown } | null = null;

export function leerKpi() {
  return cache && Date.now() < cache.hasta ? cache.datos : null;
}

export function guardarKpi(datos: unknown, ms: number) {
  cache = { hasta: Date.now() + ms, datos };
}

export function invalidarKpi() {
  cache = null;
}
