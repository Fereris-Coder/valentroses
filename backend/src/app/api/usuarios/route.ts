import { exigirRol } from "@/lib/auth";
import { query } from "@/lib/db";
import { json } from "@/lib/http";

// Solo el administrador ve las cuentas. Nunca se devuelve el hash de la clave.
export async function GET(req: Request) {
  const s = await exigirRol(req, ["administrador"]);
  if (s instanceof Response) return s;
  const { rows } = await query(
    `SELECT u.id, u.email, u.nombre, u.rol, u.activo, u.creado_en,
            (SELECT max(a.creado_en) FROM auditoria a WHERE a.usuario_id = u.id AND a.accion = 'login') AS ultimo_acceso
       FROM usuarios u ORDER BY u.rol, u.email`
  );
  return json({ usuarios: rows });
}
