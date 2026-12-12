import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { SignJWT } from "jose";
import { POST as login } from "@/app/api/auth/login/route";
import { GET as plagas } from "@/app/api/catalogos/plagas/route";
import { GET as ubicaciones } from "@/app/api/catalogos/ubicaciones/route";
import { POST as sync } from "@/app/api/inspecciones/sync/route";
import { GET as listar } from "@/app/api/inspecciones/route";
import { GET as kpi } from "@/app/api/kpi/route";
import { GET as health } from "@/app/api/health/route";
import { GET as usuarios } from "@/app/api/usuarios/route";
import { _reiniciarLimitador, firmarToken } from "@/lib/auth";
import { query } from "@/lib/db";
import { CREDENCIALES, inspeccion, req } from "./helpers";

const tokens: Record<string, string> = {};

async function entrar(rol: keyof typeof CREDENCIALES) {
  const r = await login(req("/api/auth/login", { method: "POST", body: JSON.stringify(CREDENCIALES[rol]) }));
  expect(r.status).toBe(200);
  return (await r.json()).token as string;
}

beforeAll(async () => {
  for (const rol of Object.keys(CREDENCIALES) as (keyof typeof CREDENCIALES)[]) tokens[rol] = await entrar(rol);
});
beforeEach(() => _reiniciarLimitador());

describe("Estado del servicio", () => {
  it("health responde con la base conectada", async () => {
    const r = await health();
    expect(r.status).toBe(200);
    expect(await r.json()).toEqual({ ok: true, db: "ok" });
  });
});

describe("Autenticación", () => {
  it("con credenciales válidas devuelve token y nunca el hash de la clave", async () => {
    const r = await login(req("/api/auth/login", { method: "POST", body: JSON.stringify(CREDENCIALES.monitoreador) }));
    const body = await r.json();
    expect(r.status).toBe(200);
    expect(body.token).toMatch(/^ey/);
    expect(JSON.stringify(body)).not.toMatch(/password|hash|\$2[aby]\$/);
  });

  it("clave incorrecta y usuario inexistente dan el mismo mensaje (no revela qué cuentas existen)", async () => {
    const a = await login(req("/api/auth/login", { method: "POST", body: JSON.stringify({ email: CREDENCIALES.monitoreador.email, password: "mala" }) }));
    const b = await login(req("/api/auth/login", { method: "POST", body: JSON.stringify({ email: "nadie@valentroses.local", password: "mala" }) }));
    expect(a.status).toBe(401);
    expect(b.status).toBe(401);
    expect(await a.json()).toEqual(await b.json());
  });

  it("rechaza inyección SQL en el correo", async () => {
    for (const email of ["' OR 1=1 --", "admin@valentroses.local' --", "x@x.com'; DROP TABLE usuarios; --"]) {
      const r = await login(req("/api/auth/login", { method: "POST", body: JSON.stringify({ email, password: "x" }) }));
      expect([400, 401]).toContain(r.status);
      expect((await r.json()).token).toBeUndefined();
    }
    const { rows } = await query("SELECT count(*)::int AS n FROM usuarios");
    expect(rows[0].n).toBe(4);
  });

  it("bloquea por fuerza bruta tras 5 intentos fallidos desde la misma IP", async () => {
    const intento = () =>
      login(req("/api/auth/login", { method: "POST", ip: "200.1.1.1", body: JSON.stringify({ email: CREDENCIALES.administrador.email, password: "incorrecta" }) }));
    for (let i = 0; i < 5; i++) expect((await intento()).status).toBe(401);
    expect((await intento()).status).toBe(429);
    const ok = await login(req("/api/auth/login", { method: "POST", ip: "200.1.1.1", body: JSON.stringify(CREDENCIALES.administrador) }));
    expect(ok.status).toBe(429);
  });

  it("rechaza JSON malformado y cuerpos de más de 1 MB", async () => {
    const malo = await login(req("/api/auth/login", { method: "POST", body: "{no es json" }));
    expect(malo.status).toBe(400);
    const grande = await sync(req("/api/inspecciones/sync", { method: "POST", token: tokens.monitoreador, body: "x".repeat(1_100_000) }));
    expect(grande.status).toBe(413);
  });
});

describe("Tokens", () => {
  const protegida = () => plagas(req("/api/catalogos/plagas"));

  it("sin token responde 401", async () => {
    expect((await protegida()).status).toBe(401);
  });

  it("token alterado, firmado con otra clave, vencido o con alg none responde 401", async () => {
    const t = tokens.monitoreador;
    const alterado = t.slice(0, -4) + (t.endsWith("AAAA") ? "BBBB" : "AAAA");
    const otraClave = await new SignJWT({ rol: "administrador", email: "x" })
      .setProtectedHeader({ alg: "HS256" }).setSubject("1").setIssuer("valentroses-api").setAudience("valentroses-apps").setExpirationTime("1h")
      .sign(new TextEncoder().encode("otra-clave-distinta-de-mas-de-32-caracteres!!"));
    const vencido = await firmarToken({ id: 1, email: "a", rol: "administrador" }, "-1m");
    const b64 = (o: object) => Buffer.from(JSON.stringify(o)).toString("base64url");
    const sinFirma = `${b64({ alg: "none", typ: "JWT" })}.${b64({ sub: "1", rol: "administrador", iss: "valentroses-api", aud: "valentroses-apps" })}.`;

    for (const token of [alterado, otraClave, vencido, sinFirma, "basura"]) {
      const r = await plagas(req("/api/catalogos/plagas", { token }));
      expect(r.status, `token: ${token.slice(0, 20)}`).toBe(401);
    }
  });
});

describe("Control de acceso por rol", () => {
  it("el monitoreador puede leer catálogos y sincronizar", async () => {
    expect((await plagas(req("/api/catalogos/plagas", { token: tokens.monitoreador }))).status).toBe(200);
    const u = await ubicaciones(req("/api/catalogos/ubicaciones", { token: tokens.monitoreador }));
    expect((await u.json()).ubicaciones).toHaveLength(48);
  });

  it("el monitoreador NO puede ver el listado ni los KPI", async () => {
    expect((await listar(req("/api/inspecciones", { token: tokens.monitoreador }))).status).toBe(403);
    expect((await kpi(req("/api/kpi", { token: tokens.monitoreador }))).status).toBe(403);
  });

  it("el gerente solo lee: ve listado y KPI pero no puede registrar ni ver usuarios", async () => {
    expect((await listar(req("/api/inspecciones", { token: tokens.gerente }))).status).toBe(200);
    expect((await kpi(req("/api/kpi", { token: tokens.gerente }))).status).toBe(200);
    const r = await sync(req("/api/inspecciones/sync", { method: "POST", token: tokens.gerente, body: JSON.stringify({ inspecciones: [inspeccion()] }) }));
    expect(r.status).toBe(403);
    expect((await usuarios(req("/api/usuarios", { token: tokens.gerente }))).status).toBe(403);
  });

  it("solo el administrador ve las cuentas, sin hashes de clave", async () => {
    for (const rol of ["monitoreador", "supervisor", "gerente"]) {
      expect((await usuarios(req("/api/usuarios", { token: tokens[rol] }))).status).toBe(403);
    }
    const r = await usuarios(req("/api/usuarios", { token: tokens.administrador }));
    expect(r.status).toBe(200);
    const body = await r.json();
    expect(body.usuarios).toHaveLength(4);
    expect(JSON.stringify(body)).not.toMatch(/password|hash|\$2[aby]\$/);
  });

  it("supervisor y administrador sí pueden", async () => {
    for (const rol of ["supervisor", "administrador"]) {
      expect((await listar(req("/api/inspecciones", { token: tokens[rol] }))).status).toBe(200);
      expect((await kpi(req("/api/kpi", { token: tokens[rol] }))).status).toBe(200);
    }
  });
});

describe("Sincronización de inspecciones", () => {
  const enviar = (inspecciones: unknown[], token = tokens.monitoreador) =>
    sync(req("/api/inspecciones/sync", { method: "POST", token, body: JSON.stringify({ inspecciones }) }));

  it("guarda un lote válido y es idempotente si el teléfono lo reenvía", async () => {
    const lote = [inspeccion(), inspeccion({ plagaId: 2, nivel: 4 }), inspeccion({ plagaId: 3, nivel: 0 })];
    const a = await (await enviar(lote)).json();
    expect(a).toEqual({ recibidas: 3, insertadas: 3, duplicadas: 0 });
    const b = await (await enviar(lote)).json();
    expect(b).toEqual({ recibidas: 3, insertadas: 0, duplicadas: 3 });
  });

  it("rechaza valores fuera de rango, fechas futuras y lotes de más de 200", async () => {
    const casos = [
      [inspeccion({ nivel: 9 })],
      [inspeccion({ latitud: 200 })],
      [inspeccion({ longitud: -500 })],
      [inspeccion({ id: "no-es-uuid" })],
      [inspeccion({ observacion: "x".repeat(501) })],
      [inspeccion({ cuadroId: "1; DROP TABLE inspecciones" })],
      Array.from({ length: 201 }, () => inspeccion()),
      [],
    ];
    for (const lote of casos) expect((await enviar(lote)).status).toBe(400);
    expect((await enviar([inspeccion({ registradoEn: new Date(Date.now() + 3_600_000).toISOString() })])).status).toBe(400);
  });

  it("un cuadro inexistente rechaza todo el lote sin guardar nada", async () => {
    const valida = inspeccion();
    const r = await enviar([valida, inspeccion({ cuadroId: 99999 })]);
    expect(r.status).toBe(422);
    const { rows } = await query("SELECT count(*)::int AS n FROM inspecciones WHERE id = $1", [valida.id]);
    expect(rows[0].n).toBe(0);
  });

  it("guarda el texto tal cual, sin ejecutarlo (las consultas son parametrizadas)", async () => {
    const malicioso = inspeccion({ observacion: "'); DELETE FROM inspecciones; -- <script>alert(1)</script>" });
    expect((await enviar([malicioso])).status).toBe(200);
    const { rows } = await query("SELECT observacion FROM inspecciones WHERE id = $1", [malicioso.id]);
    expect(rows[0].observacion).toBe(malicioso.observacion);
    const { rows: total } = await query("SELECT count(*)::int AS n FROM inspecciones");
    expect(total[0].n).toBeGreaterThan(0);
  });

  it("10 lotes simultáneos con un pool de 5 conexiones terminan sin bloquearse", async () => {
    const inicio = Date.now();
    const respuestas = await Promise.all(Array.from({ length: 10 }, () => enviar(Array.from({ length: 20 }, () => inspeccion()))));
    expect(respuestas.every((r) => r.status === 200)).toBe(true);
    expect(Date.now() - inicio).toBeLessThan(3000);
  });

  it("registra la sincronización en la auditoría con el usuario", async () => {
    await enviar([inspeccion()]);
    const { rows } = await query(
      "SELECT a.accion, u.rol FROM auditoria a JOIN usuarios u ON u.id = a.usuario_id WHERE a.accion = 'sync_inspecciones' ORDER BY a.id DESC LIMIT 1"
    );
    expect(rows[0]).toEqual({ accion: "sync_inspecciones", rol: "monitoreador" });
  });

  it("los KPI reflejan lo sincronizado aunque estén en caché", async () => {
    const antes = (await (await kpi(req("/api/kpi", { token: tokens.supervisor }))).json()).totalInspecciones;
    await enviar([inspeccion({ nivel: 4 })]);
    const body = await (await kpi(req("/api/kpi", { token: tokens.supervisor }))).json();
    expect(body.totalInspecciones).toBe(antes + 1);
    expect(body.totalInspecciones).toBeGreaterThanOrEqual(4);
    expect(body.focosNivelAlto).toBeGreaterThanOrEqual(1);
    expect(body.porPlaga).toHaveLength(3);
  });

  it("los filtros del listado validan su formato", async () => {
    expect((await listar(req("/api/inspecciones?bloque=B01' OR '1'='1", { token: tokens.supervisor }))).status).toBe(400);
    expect((await listar(req("/api/inspecciones?limite=100000", { token: tokens.supervisor }))).status).toBe(400);
    expect((await listar(req("/api/inspecciones?bloque=B01&limite=5", { token: tokens.supervisor }))).status).toBe(200);
  });
});
