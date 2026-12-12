import { ZodError } from "zod";

export const MAX_BODY_BYTES = 1_000_000; // 1 MB

export function json(data: unknown, status = 200) {
  return Response.json(data, { status, headers: { "Cache-Control": "no-store" } });
}

export function error(status: number, mensaje: string, extra?: Record<string, unknown>) {
  return json({ error: mensaje, ...extra }, status);
}

export function clientIp(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for");
  return (fwd?.split(",")[0].trim() || req.headers.get("x-real-ip") || "desconocida").slice(0, 64);
}

/** Lee y valida JSON con límite de tamaño. Devuelve Response si algo falla. */
export async function readJson(req: Request): Promise<unknown | Response> {
  const declared = Number(req.headers.get("content-length") ?? 0);
  if (declared > MAX_BODY_BYTES) return error(413, "Cuerpo demasiado grande");
  const text = await req.text();
  if (Buffer.byteLength(text) > MAX_BODY_BYTES) return error(413, "Cuerpo demasiado grande");
  try {
    return JSON.parse(text);
  } catch {
    return error(400, "JSON inválido");
  }
}

export function validationError(e: ZodError) {
  return error(400, "Datos inválidos", {
    detalles: e.issues.slice(0, 10).map((i) => ({ campo: i.path.join("."), mensaje: i.message })),
  });
}
