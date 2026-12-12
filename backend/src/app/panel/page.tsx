"use client";

import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { api, cerrarSesion, ErrorApi, leerSesion, NOMBRE_ROL } from "@/lib/cliente";
import type { Punto } from "./Mapa";

const Mapa = dynamic(() => import("./Mapa"), { ssr: false, loading: () => <div className="mapa" /> });

type Kpi = { totalInspecciones: number; focosNivelAlto: number; minutosPromedioHastaSincronizar: number | null; porPlaga: { plaga: string; inspecciones: number; nivel_promedio: string }[] };
type Ubicacion = { cuadro_id: number; bloque: string; nave: string; cama: string; cuadro: string };
type Plaga = { id: number; codigo: string; nombre: string };
type Cuenta = { id: number; email: string; nombre: string; rol: string; activo: boolean; ultimo_acceso: string | null };

const PUEDE_LEER = ["supervisor", "gerente", "administrador"];
const PUEDE_REGISTRAR = ["monitoreador", "supervisor", "administrador"];

// El panel solo se dibuja en el navegador: la sesión vive en sessionStorage.
export default dynamic(() => Promise.resolve(Panel), { ssr: false });

function Panel() {
  const router = useRouter();
  const [sesion] = useState(leerSesion);
  const [version, setVersion] = useState(0);
  const recargar = useCallback(() => setVersion((v) => v + 1), []);
  const [kpi, setKpi] = useState<Kpi | null>(null);
  const [puntos, setPuntos] = useState<Punto[]>([]);
  const [bloque, setBloque] = useState("");
  const [cuentas, setCuentas] = useState<Cuenta[]>([]);
  const [error, setError] = useState("");

  const salir = useCallback(() => {
    cerrarSesion();
    router.replace("/login");
  }, [router]);

  const manejar = useCallback((e: unknown) => {
    if (e instanceof ErrorApi && e.status === 401) salir();
    else setError(e instanceof Error ? e.message : "Error");
  }, [salir]);

  useEffect(() => {
    if (!sesion) router.replace("/login");
  }, [sesion, router]);

  useEffect(() => {
    if (!sesion || !PUEDE_LEER.includes(sesion.usuario.rol)) return;
    let vivo = true;
    (async () => {
      try {
        const q = new URLSearchParams({ limite: "500", ...(bloque ? { bloque } : {}) });
        const [k, l] = await Promise.all([
          api<Kpi>("/kpi", sesion.token),
          api<{ inspecciones: Punto[] }>(`/inspecciones?${q}`, sesion.token),
        ]);
        const c = sesion.usuario.rol === "administrador" ? (await api<{ usuarios: Cuenta[] }>("/usuarios", sesion.token)).usuarios : [];
        if (!vivo) return;
        setKpi(k);
        setPuntos(l.inspecciones);
        setCuentas(c);
      } catch (e) {
        if (vivo) manejar(e);
      }
    })();
    return () => { vivo = false; };
  }, [sesion, bloque, version, manejar]);

  if (!sesion) return null;
  const { usuario, token } = sesion;

  return (
    <>
      <div className="barra">
        <strong>ValentRoses</strong>
        <span>{usuario.nombre} · <span className="chip" style={{ color: "var(--tinta)" }}>{NOMBRE_ROL[usuario.rol]}</span></span>
        <button onClick={salir}>Salir</button>
      </div>
      <div className="contenido">
        {error && <p className="error">{error}</p>}

        {PUEDE_LEER.includes(usuario.rol) && kpi && (
          <>
            <div className="tarjetas">
              <div className="tarjeta"><div className="valor">{kpi.totalInspecciones}</div><div className="etiqueta">Inspecciones en 7 días</div></div>
              <div className="tarjeta"><div className="valor">{kpi.focosNivelAlto}</div><div className="etiqueta">Focos de nivel 3 o 4</div></div>
              <div className="tarjeta"><div className="valor">{kpi.minutosPromedioHastaSincronizar ?? "—"}</div><div className="etiqueta">Minutos promedio hasta sincronizar</div></div>
              {kpi.porPlaga.map((p) => (
                <div className="tarjeta" key={p.plaga}><div className="valor">{p.inspecciones}</div><div className="etiqueta">{p.plaga} · nivel promedio {p.nivel_promedio}</div></div>
              ))}
            </div>

            <div className="panel">
              <h2>Mapa de focos</h2>
              <div className="fila" style={{ maxWidth: 360, marginBottom: 10 }}>
                <select value={bloque} onChange={(e) => setBloque(e.target.value)} aria-label="Filtrar por bloque">
                  <option value="">Todos los bloques</option>
                  {[...new Set(puntos.map((p) => p.bloque))].sort().map((b) => <option key={b} value={b}>{b}</option>)}
                </select>
                <button onClick={recargar}>Actualizar</button>
              </div>
              <Mapa puntos={puntos} />
            </div>

            <div className="panel">
              <h2>Últimas inspecciones</h2>
              <div style={{ overflowX: "auto" }}>
                <table>
                  <thead><tr><th>Fecha</th><th>Ubicación</th><th>Plaga</th><th>Nivel</th><th>Observación</th></tr></thead>
                  <tbody>
                    {puntos.slice(0, 25).map((p) => (
                      <tr key={p.id}>
                        <td>{new Date(p.registrado_en).toLocaleString("es-EC")}</td>
                        <td>{p.bloque} / {p.nave} / {p.cama} / {p.cuadro}</td>
                        <td>{p.plaga}</td>
                        <td>{p.nivel}</td>
                        <td>{(p as Punto & { observacion?: string }).observacion ?? ""}</td>
                      </tr>
                    ))}
                    {!puntos.length && <tr><td colSpan={5}>Aún no hay inspecciones registradas.</td></tr>}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {PUEDE_REGISTRAR.includes(usuario.rol) && <Registro token={token} alGuardar={recargar} onError={manejar} />}

        {usuario.rol === "administrador" && (
          <div className="panel">
            <h2>Usuarios</h2>
            <table>
              <thead><tr><th>Nombre</th><th>Correo</th><th>Rol</th><th>Activo</th><th>Último acceso</th></tr></thead>
              <tbody>
                {cuentas.map((c) => (
                  <tr key={c.id}>
                    <td>{c.nombre}</td><td>{c.email}</td><td>{c.rol}</td><td>{c.activo ? "Sí" : "No"}</td>
                    <td>{c.ultimo_acceso ? new Date(c.ultimo_acceso).toLocaleString("es-EC") : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {usuario.rol === "gerente" && (
          <p style={{ color: "var(--gris)" }}>La gerencia tiene acceso de solo lectura: indicadores, mapa y listado.</p>
        )}
      </div>
    </>
  );
}

function Registro({ token, alGuardar, onError }: { token: string; alGuardar: () => void; onError: (e: unknown) => void }) {
  const [ubicaciones, setUbicaciones] = useState<Ubicacion[]>([]);
  const [plagas, setPlagas] = useState<Plaga[]>([]);
  const [cuadroId, setCuadroId] = useState("");
  const [plagaId, setPlagaId] = useState("");
  const [nivel, setNivel] = useState("0");
  const [observacion, setObservacion] = useState("");
  const [aviso, setAviso] = useState("");
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    Promise.all([
      api<{ ubicaciones: Ubicacion[] }>("/catalogos/ubicaciones", token),
      api<{ plagas: Plaga[] }>("/catalogos/plagas", token),
    ]).then(([u, p]) => { setUbicaciones(u.ubicaciones); setPlagas(p.plagas); }).catch(onError);
  }, [token, onError]);

  function posicion(): Promise<{ lat: number; lon: number; real: boolean }> {
    return new Promise((ok) => {
      const respaldo = { lat: 0.0475 + (Math.random() - 0.5) * 0.004, lon: -78.2185 + (Math.random() - 0.5) * 0.004, real: false };
      if (!navigator.geolocation) return ok(respaldo);
      navigator.geolocation.getCurrentPosition(
        (p) => ok({ lat: p.coords.latitude, lon: p.coords.longitude, real: true }),
        () => ok(respaldo),
        { timeout: 8000 }
      );
    });
  }

  async function guardar(e: React.FormEvent) {
    e.preventDefault();
    setGuardando(true);
    setAviso("");
    try {
      const pos = await posicion();
      await api("/inspecciones/sync", token, {
        method: "POST",
        body: JSON.stringify({
          inspecciones: [{
            id: crypto.randomUUID(), cuadroId: Number(cuadroId), plagaId: Number(plagaId), nivel: Number(nivel),
            latitud: pos.lat, longitud: pos.lon, observacion: observacion.trim() || undefined, registradoEn: new Date().toISOString(),
          }],
        }),
      });
      setAviso(pos.real ? "Inspección guardada con tu ubicación GPS." : "Inspección guardada con una ubicación simulada en Tabacundo (no se obtuvo GPS).");
      setObservacion("");
      alGuardar();
    } catch (err) {
      onError(err);
    } finally {
      setGuardando(false);
    }
  }

  return (
    <form className="panel" onSubmit={guardar}>
      <h2>Registrar inspección</h2>
      <p style={{ marginTop: 0, color: "var(--gris)", fontSize: 13 }}>Versión web para pruebas. En el campo se usa la app móvil, que guarda sin señal.</p>
      <div className="fila">
        <div>
          <label htmlFor="cuadro">Ubicación</label>
          <select id="cuadro" value={cuadroId} onChange={(e) => setCuadroId(e.target.value)} required>
            <option value="">Elegir…</option>
            {ubicaciones.map((u) => <option key={u.cuadro_id} value={u.cuadro_id}>{u.bloque} / {u.nave} / {u.cama} / {u.cuadro}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="plaga">Plaga</label>
          <select id="plaga" value={plagaId} onChange={(e) => setPlagaId(e.target.value)} required>
            <option value="">Elegir…</option>
            {plagas.map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="nivel">Nivel (0 a 4)</label>
          <select id="nivel" value={nivel} onChange={(e) => setNivel(e.target.value)}>
            {[0, 1, 2, 3, 4].map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
        </div>
      </div>
      <label htmlFor="obs">Observación</label>
      <textarea id="obs" maxLength={500} rows={2} value={observacion} onChange={(e) => setObservacion(e.target.value)} />
      {aviso && <p className="ok">{aviso}</p>}
      <p><button type="submit" disabled={guardando}>{guardando ? "Guardando…" : "Guardar"}</button></p>
    </form>
  );
}
