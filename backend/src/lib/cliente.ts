"use client";

export type Rol = "monitoreador" | "supervisor" | "gerente" | "administrador";
export type Usuario = { id: number; email: string; nombre: string; rol: Rol };

const K_TOKEN = "vr_token";
const K_USUARIO = "vr_usuario";

export function guardarSesion(token: string, usuario: Usuario) {
  sessionStorage.setItem(K_TOKEN, token);
  sessionStorage.setItem(K_USUARIO, JSON.stringify(usuario));
}

export function leerSesion(): { token: string; usuario: Usuario } | null {
  try {
    const token = sessionStorage.getItem(K_TOKEN);
    const u = sessionStorage.getItem(K_USUARIO);
    return token && u ? { token, usuario: JSON.parse(u) as Usuario } : null;
  } catch {
    return null;
  }
}

export function cerrarSesion() {
  sessionStorage.removeItem(K_TOKEN);
  sessionStorage.removeItem(K_USUARIO);
}

export class ErrorApi extends Error {
  constructor(public status: number, mensaje: string) {
    super(mensaje);
  }
}

export async function api<T>(ruta: string, token: string | null, init: RequestInit = {}): Promise<T> {
  const r = await fetch(`/api${ruta}`, {
    ...init,
    headers: { "content-type": "application/json", ...(token ? { authorization: `Bearer ${token}` } : {}), ...init.headers },
  });
  const body = await r.json().catch(() => ({}));
  if (!r.ok) throw new ErrorApi(r.status, body.error ?? `Error ${r.status}`);
  return body as T;
}

export const NOMBRE_ROL: Record<Rol, string> = {
  monitoreador: "Monitoreador de campo",
  supervisor: "Supervisor agronómico",
  gerente: "Gerencia (solo lectura)",
  administrador: "Administrador",
};
