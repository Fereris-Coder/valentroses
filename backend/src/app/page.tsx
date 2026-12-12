const rutas = [
  ["GET", "/api/health", "Estado del servidor y la base de datos", "Público"],
  ["POST", "/api/auth/login", "Inicia sesión y devuelve el token JWT", "Público"],
  ["GET", "/api/catalogos/ubicaciones", "Bloques, naves, camas y cuadros", "Todos los roles"],
  ["GET", "/api/catalogos/plagas", "Plagas y niveles de incidencia", "Todos los roles"],
  ["POST", "/api/inspecciones/sync", "Recibe un lote de hasta 200 inspecciones guardadas sin señal", "Todos los roles"],
  ["GET", "/api/inspecciones", "Lista para el portal y el mapa (filtros: bloque, desde, limite)", "Supervisor, administrador"],
  ["GET", "/api/kpi", "Indicadores de los últimos 7 días", "Supervisor, administrador"],
];

export default function Home() {
  return (
    <main style={{ maxWidth: 860, margin: "0 auto", padding: "40px 20px", fontFamily: "system-ui, sans-serif", lineHeight: 1.6 }}>
      <h1 style={{ color: "#2f6b4f", marginBottom: 4 }}>ValentRoses · API y portal</h1>
      <p style={{ marginTop: 0, color: "#555" }}>
        Monitoreo fitosanitario, geolocalización de focos y control de plagas. Proyecto Integrador, Grupo 4, UNIANDES.
      </p>
      <p>El portal de supervisores (mapa de focos y tablero) se construye en el sprint 4. Por ahora, estas son las rutas de la API:</p>
      <table style={{ borderCollapse: "collapse", width: "100%", fontSize: 14 }}>
        <thead>
          <tr style={{ background: "#e6f0ea", textAlign: "left" }}>
            <th style={{ padding: 8 }}>Método</th><th style={{ padding: 8 }}>Ruta</th><th style={{ padding: 8 }}>Qué hace</th><th style={{ padding: 8 }}>Acceso</th>
          </tr>
        </thead>
        <tbody>
          {rutas.map(([m, r, d, a]) => (
            <tr key={r} style={{ borderBottom: "1px solid #e3e0d8" }}>
              <td style={{ padding: 8 }}>{m}</td><td style={{ padding: 8 }}><code>{r}</code></td><td style={{ padding: 8 }}>{d}</td><td style={{ padding: 8 }}>{a}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  );
}
