import { SignJWT, jwtVerify } from "jose";
import { error } from "./http";

export type Rol = "monitoreador" | "supervisor" | "gerente" | "administrador";
export type Sesion = { id: number; email: string; rol: Rol };

export const TODOS: Rol[] = ["monitoreador", "supervisor", "gerente", "administrador"];
export const LECTURA: Rol[] = ["supervisor", "gerente", "administrador"];

const ISSUER = "valentroses-api";
const AUDIENCE = "valentroses-apps";

function secret() {
  const s = process.env.JWT_SECRET;
  if (!s || s.length < 32) throw new Error("JWT_SECRET debe tener al menos 32 caracteres");
  return new TextEncoder().encode(s);
}

export async function firmarToken(u: Sesion, expiracion = process.env.JWT_EXPIRES_IN ?? "8h") {
  return new SignJWT({ email: u.email, rol: u.rol })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(String(u.id))
    .setIssuer(ISSUER)
    .setAudience(AUDIENCE)
    .setIssuedAt()
    .setExpirationTime(expiracion)
    .sign(secret());
}

export async function leerSesion(req: Request): Promise<Sesion | null> {
  const h = req.headers.get("authorization");
  if (!h?.startsWith("Bearer ")) return null;
  try {
    const { payload } = await jwtVerify(h.slice(7), secret(), {
      issuer: ISSUER,
      audience: AUDIENCE,
      algorithms: ["HS256"],
    });
    const rol = payload.rol as Rol;
    if (!TODOS.includes(rol)) return null;
    return { id: Number(payload.sub), email: String(payload.email), rol };
  } catch {
    return null;
  }
}

/** Devuelve la sesión o una Response 401/403. */
export async function exigirRol(req: Request, roles: Rol[]): Promise<Sesion | Response> {
  const s = await leerSesion(req);
  if (!s) return error(401, "No autenticado");
  if (!roles.includes(s.rol)) return error(403, "No autorizado para este recurso");
  return s;
}


// Limitador de intentos de login en memoria (suficiente para un solo servidor).
const intentos = new Map<string, { n: number; hasta: number }>();
const MAX_INTENTOS = 5;
const VENTANA_MS = 15 * 60 * 1000;

export function bloqueado(clave: string) {
  const r = intentos.get(clave);
  if (!r) return false;
  if (Date.now() > r.hasta) {
    intentos.delete(clave);
    return false;
  }
  return r.n >= MAX_INTENTOS;
}

export function registrarFallo(clave: string) {
  const r = intentos.get(clave);
  if (!r || Date.now() > r.hasta) intentos.set(clave, { n: 1, hasta: Date.now() + VENTANA_MS });
  else r.n += 1;
}

export function limpiarFallos(clave: string) {
  intentos.delete(clave);
}

export function _reiniciarLimitador() {
  intentos.clear();
}
