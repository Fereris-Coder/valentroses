# Medición de recursos de la API

Fecha: 2026-12-12 · Equipo de prueba: 2 núcleos (Intel(R) Xeon(R) Processor @ 2.10GHz), 7,8 GB de RAM · Node v22.23.5
Carga: 10 conexiones simultáneas durante 10 s por escenario, con PostgreSQL en la misma máquina.
Servidor: build de producción de Next.js (`output: "standalone"`), pool de 5 conexiones a la base, límite de memoria de Node de 192 MB (`--max-old-space-size`).

## Resumen

- Arranque del servidor: 389 ms.
- Memoria en reposo (RSS): 87,8 MB; al terminar las pruebas: 170,0 MB.
- Inspecciones guardadas durante la prueba: 160.750 (tabla de 28 MB).

## Resultados por escenario

| Escenario | Peticiones/s | Latencia p50 (ms) | Latencia p99 (ms) | Errores | Pico de memoria (MB) | CPU del proceso (% de 1 núcleo) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| GET /api/health | 842 | 10 | 28 | 0 | 150,4 | 118 |
| GET /api/catalogos/ubicaciones (48 cuadros) | 800 | 11 | 31 | 0 | 154,4 | 105 |
| POST /api/inspecciones/sync (lote de 50) | 322 (16.075 inspecciones/s) | 29 | 63 | 0 | 169,7 | 82 |
| GET /api/kpi | 1.071 | 7 | 24 | 0 | 170,0 | 106 |

## Cómo leerlo

Una finca como ValentRoses genera cientos de inspecciones al día, no por segundo. Estas cifras muestran el margen que queda: el cuello de botella real será la señal en los invernaderos, no el servidor.
Para repetir la medición: `cd backend && npm run build && npm run bench`.
