import { randomUUID } from "node:crypto";

export const BASE = "http://localhost:3000";
let ipSeq = 0;

export function req(path: string, init: RequestInit & { token?: string; ip?: string } = {}) {
  const headers = new Headers(init.headers);
  if (init.token) headers.set("authorization", `Bearer ${init.token}`);
  if (init.body && !headers.has("content-type")) headers.set("content-type", "application/json");
  headers.set("x-forwarded-for", init.ip ?? `10.0.0.${++ipSeq % 250}`);
  return new Request(BASE + path, { ...init, headers });
}

export const CREDENCIALES = {
  administrador: { email: "admin@valentroses.local", password: "Admin#2026dev" },
  gerente: { email: "gerente@valentroses.local", password: "Gerente#2026dev" },
  supervisor: { email: "supervisor@valentroses.local", password: "Super#2026dev" },
  monitoreador: { email: "monitor@valentroses.local", password: "Monitor#2026dev" },
};

export function inspeccion(over: Record<string, unknown> = {}) {
  return {
    id: randomUUID(),
    cuadroId: 1,
    plagaId: 1,
    nivel: 2,
    latitud: 0.0532,
    longitud: -78.2061,
    observacion: "Foco en la esquina norte",
    registradoEn: new Date(Date.now() - 60_000).toISOString(),
    ...over,
  };
}

