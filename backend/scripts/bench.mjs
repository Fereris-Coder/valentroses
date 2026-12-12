// Medición de recursos de la API en modo producción.
// Uso: npm run build && npm run bench
// Levanta PostgreSQL efímero (o usa BENCH_DATABASE_URL), arranca el servidor standalone,
// mide memoria (RSS) y CPU del proceso y corre carga con autocannon. Escribe ../docs/rendimiento.md
import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { cpus, tmpdir, totalmem } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import autocannon from "autocannon";
import pg from "pg";
import { migrate, seed } from "./db-tools.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const PORT = 3100;
const BASE = `http://127.0.0.1:${PORT}`;
const DURACION = Number(process.env.BENCH_SECONDS ?? 10);
const CONEXIONES = Number(process.env.BENCH_CONNECTIONS ?? 10);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const rssMB = (pid) => {
  const m = readFileSync(`/proc/${pid}/status`, "utf8").match(/VmRSS:\s+(\d+)/);
  return m ? Number(m[1]) / 1024 : NaN;
};
const cpuTicks = (pid) => {
  const f = readFileSync(`/proc/${pid}/stat`, "utf8").split(") ")[1].split(" ");
  return Number(f[11]) + Number(f[12]); // utime + stime
};

let db, dir;
let url = process.env.BENCH_DATABASE_URL;
if (!url) {
  const { default: EmbeddedPostgres } = await import("embedded-postgres");
  dir = mkdtempSync(join(tmpdir(), "vr-bench-"));
  chmodSync(dir, 0o777);
  db = new EmbeddedPostgres({ databaseDir: join(dir, "data"), port: 54330, user: "postgres", password: "postgres", persistent: false, onLog: () => {}, onError: () => {} });
  await db.initialise();
  await db.start();
  await db.createDatabase("valentroses_bench");
  url = "postgresql://postgres:postgres@127.0.0.1:54330/valentroses_bench";
}
const c = new pg.Client({ connectionString: url });
await c.connect();
await migrate(c);
await seed(c);

const server = join(root, ".next", "standalone", "server.js");
if (!existsSync(server)) throw new Error("Primero ejecuta: npm run build");
const MAX_HEAP_MB = Number(process.env.BENCH_MAX_HEAP_MB ?? 192);
const proc = spawn(process.execPath, [`--max-old-space-size=${MAX_HEAP_MB}`, server], {
  env: { ...process.env, PORT: String(PORT), HOSTNAME: "127.0.0.1", DATABASE_URL: url, JWT_SECRET: "clave-de-benchmark-con-mas-de-32-caracteres-xyz", NODE_ENV: "production" },
  stdio: "ignore",
});

const t0 = Date.now();
for (;;) {
  try { if ((await fetch(`${BASE}/api/health`)).ok) break; } catch { /* aún arrancando */ }
  if (Date.now() - t0 > 30_000) throw new Error("El servidor no arrancó");
  await sleep(100);
}
const arranqueMs = Date.now() - t0;
await sleep(1500);
const rssReposo = rssMB(proc.pid);

const login = await fetch(`${BASE}/api/auth/login`, {
  method: "POST", headers: { "content-type": "application/json" },
  body: JSON.stringify({ email: "monitor@valentroses.local", password: process.env.SEED_MONITOR_PASSWORD || "Monitor#2026dev" }),
});
const { token } = await login.json();
const sup = await (await fetch(`${BASE}/api/auth/login`, {
  method: "POST", headers: { "content-type": "application/json" },
  body: JSON.stringify({ email: "supervisor@valentroses.local", password: process.env.SEED_SUPERVISOR_PASSWORD || "Super#2026dev" }),
})).json();
const auth = (t) => ({ authorization: `Bearer ${t}`, "content-type": "application/json" });

const lote = (n) => JSON.stringify({
  inspecciones: Array.from({ length: n }, (_, i) => ({
    id: randomUUID(), cuadroId: 1 + (i % 48), plagaId: 1 + (i % 3), nivel: i % 5,
    latitud: 0.05 + i / 1e5, longitud: -78.2 - i / 1e5, observacion: "medición",
    registradoEn: new Date(Date.now() - 600_000).toISOString(),
  })),
});

const escenarios = [
  { nombre: "GET /api/health", opts: { url: `${BASE}/api/health` } },
  { nombre: "GET /api/catalogos/ubicaciones (48 cuadros)", opts: { url: `${BASE}/api/catalogos/ubicaciones`, headers: auth(token) } },
  { nombre: "POST /api/inspecciones/sync (lote de 50)", propio: true, filas: 50 },
  { nombre: "GET /api/kpi", opts: { url: `${BASE}/api/kpi`, headers: auth(sup.token) } },
];

// Carga propia para POST con cuerpo distinto en cada petición (UUID nuevos).
async function cargaSync(t, n) {
  const lat = [];
  let errores = 0;
  const fin = Date.now() + DURACION * 1000;
  await Promise.all(Array.from({ length: CONEXIONES }, async () => {
    while (Date.now() < fin) {
      const body = lote(n);
      const a = performance.now();
      const res = await fetch(`${BASE}/api/inspecciones/sync`, { method: "POST", headers: auth(t), body });
      await res.arrayBuffer();
      lat.push(performance.now() - a);
      if (!res.ok) errores++;
    }
  }));
  lat.sort((x, y) => x - y);
  const pct = (p) => lat[Math.min(lat.length - 1, Math.floor((p / 100) * lat.length))] ?? 0;
  return { requests: { average: lat.length / DURACION, total: lat.length }, latency: { p50: pct(50), p99: pct(99) }, errors: errores, non2xx: 0 };
}

const ticksSeg = 100; // CLK_TCK habitual en Linux
const resultados = [];
for (const e of escenarios) {
  let pico = rssMB(proc.pid);
  const muestreo = setInterval(() => { pico = Math.max(pico, rssMB(proc.pid)); }, 200);
  const cpu0 = cpuTicks(proc.pid);
  const r = e.propio ? await cargaSync(token, 50) : await autocannon({ ...e.opts, connections: CONEXIONES, duration: DURACION });
  const cpu1 = cpuTicks(proc.pid);
  clearInterval(muestreo);
  resultados.push({
    nombre: e.nombre,
    reqSeg: r.requests.average,
    p50: r.latency.p50,
    p99: r.latency.p99,
    errores: r.errors + r.non2xx,
    total: r.requests.total,
    filasSeg: e.filas ? r.requests.average * e.filas : null,
    picoMB: pico,
    cpuPct: ((cpu1 - cpu0) / ticksSeg / DURACION) * 100,
  });
}
const rssFinal = rssMB(proc.pid);
const { rows } = await c.query("SELECT count(*)::int AS n, pg_size_pretty(pg_total_relation_size('inspecciones')) AS tam FROM inspecciones");

proc.kill("SIGTERM");
await c.end();
if (db) { await db.stop(); rmSync(dir, { recursive: true, force: true }); }

const fmt = (n, d = 0) => Number(n).toLocaleString("es-EC", { maximumFractionDigits: d, minimumFractionDigits: d });
const fecha = new Date().toISOString().slice(0, 10);
const md = `# Medición de recursos de la API

Fecha: ${fecha} · Equipo de prueba: ${cpus().length} núcleos (${cpus()[0]?.model?.trim() ?? "CPU"}), ${fmt(totalmem() / 2 ** 30, 1)} GB de RAM · Node ${process.version}
Carga: ${CONEXIONES} conexiones simultáneas durante ${DURACION} s por escenario, con PostgreSQL en la misma máquina.
Servidor: build de producción de Next.js (\`output: "standalone"\`), pool de ${process.env.DB_POOL_MAX ?? 5} conexiones a la base, límite de memoria de Node de ${MAX_HEAP_MB} MB (\`--max-old-space-size\`).

## Resumen

- Arranque del servidor: ${fmt(arranqueMs)} ms.
- Memoria en reposo (RSS): ${fmt(rssReposo, 1)} MB; al terminar las pruebas: ${fmt(rssFinal, 1)} MB.
- Inspecciones guardadas durante la prueba: ${fmt(rows[0].n)} (tabla de ${rows[0].tam}).

## Resultados por escenario

| Escenario | Peticiones/s | Latencia p50 (ms) | Latencia p99 (ms) | Errores | Pico de memoria (MB) | CPU del proceso (% de 1 núcleo) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
${resultados.map((r) => `| ${r.nombre} | ${fmt(r.reqSeg)}${r.filasSeg ? ` (${fmt(r.filasSeg)} inspecciones/s)` : ""} | ${fmt(r.p50)} | ${fmt(r.p99)} | ${r.errores} | ${fmt(r.picoMB, 1)} | ${fmt(r.cpuPct)} |`).join("\n")}

## Cómo leerlo

Una finca como ValentRoses genera cientos de inspecciones al día, no por segundo. Estas cifras muestran el margen que queda: el cuello de botella real será la señal en los invernaderos, no el servidor.
Para repetir la medición: \`cd backend && npm run build && npm run bench\`.
`;
mkdirSync(join(root, "..", "docs"), { recursive: true });
writeFileSync(join(root, "..", "docs", "rendimiento.md"), md);
console.log(md);
setTimeout(() => process.exit(0), 100);
