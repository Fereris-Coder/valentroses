import bcrypt from "bcryptjs";
import { z } from "zod";
import { auditar, query } from "@/lib/db";
import { bloqueado, firmarToken, limpiarFallos, registrarFallo, type Rol } from "@/lib/auth";
import { clientIp, error, json, readJson, validationError } from "@/lib/http";

const Login = z.object({
  email: z.string().trim().toLowerCase().email().max(120),
  password: z.string().min(1).max(128),
});

// Hash de relleno para que un usuario inexistente tarde lo mismo que uno existente.
const HASH_RELLENO = bcrypt.hashSync("relleno-no-es-una-clave", 10);

export async function POST(req: Request) {
  const body = await readJson(req);
  if (body instanceof Response) return body;
  const parsed = Login.safeParse(body);
  if (!parsed.success) return validationError(parsed.error);

  const ip = clientIp(req);
  const clave = `${ip}|${parsed.data.email}`;
  if (bloqueado(clave)) return error(429, "Demasiados intentos. Intenta de nuevo en 15 minutos.");

  const { rows } = await query<{ id: number; email: string; nombre: string; password_hash: string; rol: Rol; activo: boolean }>(
    "SELECT id, email, nombre, password_hash, rol, activo FROM usuarios WHERE email = $1",
    [parsed.data.email]
  );
  const u = rows[0];
  const ok = await bcrypt.compare(parsed.data.password, u?.password_hash ?? HASH_RELLENO);

  if (!u || !ok || !u.activo) {
    registrarFallo(clave);
    await auditar(u?.id ?? null, "login_fallido", { email: parsed.data.email }, ip);
    return error(401, "Credenciales inválidas");
  }

  limpiarFallos(clave);
  await auditar(u.id, "login", null, ip);
  const token = await firmarToken({ id: u.id, email: u.email, rol: u.rol });
  return json({ token, usuario: { id: u.id, email: u.email, nombre: u.nombre, rol: u.rol } });
}
