# ValentRoses

Aplicación móvil para el monitoreo fitosanitario, la geolocalización de focos y el control de plagas en los cultivos florícolas de la empresa ValentRoses (Tabacundo, Ecuador).

**Proyecto Integrador · 7mo semestre de Ingeniería de Software · UNIANDES · Grupo 4**
Felipe Renato Ricaurte Solis (coordinador) · Angel Stalim Aucancela Tamay · Guido Fernando Rea Valverde · Tutor: Ing. Diego Paul Palma Rivera

Guía visual de ejecución local: https://valentroses-guia-local.vercel.app

## Estado

| Parte | Carpeta | Estado |
| --- | --- | --- |
| API + portal (Next.js 16, Node.js) | `backend/` | Funciona: login JWT con roles, catálogos, sincronización por lotes, listado, KPI. 23 pruebas de seguridad pasan. Portal web por roles con mapa de focos. |
| App móvil (Ionic 8 + Angular 20 + Capacitor 7) | `app-ionic/` | Primera versión: login, registro de inspección con GPS, cola sin señal y envío. Compila. |
| Módulo nativo Kotlin | `app-kotlin/` | Por crear en el sprint 4; contrato de API listo en su README. |
| Base de datos (PostgreSQL + PostGIS) | `backend/db/`, `docker-compose.yml` | Esquema y datos de prueba (2 bloques, 48 cuadros, 3 plagas). |
| Documentos del proyecto | `docs/` | Informe, plan maestro, hoja de ruta, seguridad y rendimiento. |

## Requisitos

Node.js 20 o superior, Git y Docker Desktop. Para Android: Android Studio con JDK 17 y un emulador.

## Ejecutar en local (10 minutos)

```bash
git clone https://github.com/Fereris-Coder/valentroses.git
cd valentroses

# 1. Base de datos
docker compose up -d

# 2. API (http://localhost:3000)
cd backend
cp .env.example .env          # en Windows: copy .env.example .env
npm install
npm run db:setup              # crea tablas y datos de prueba
npm run dev

# 3. App móvil en el navegador (otra terminal, http://localhost:8100)
cd app-ionic
npm install
npm start
```

Portal web: http://localhost:3000/login. Usuarios de prueba (solo desarrollo; las claves están en `.env.example` y se cambian con las variables `SEED_*`):

| Rol | Correo | Clave |
| --- | --- | --- |
| Administrador | admin@valentroses.local | Admin#2026dev |
| Gerencia (solo lectura) | gerente@valentroses.local | Gerente#2026dev |
| Supervisor | supervisor@valentroses.local | Super#2026dev |
| Monitoreador | monitor@valentroses.local | Monitor#2026dev |

### App en Android

```bash
cd app-ionic
npx cap add android            # solo la primera vez
npm run android:sync
npm run android:open           # abre Android Studio
```

En el emulador, cambia `apiUrl` en `app-ionic/src/environments/environment.ts` a `http://10.0.2.2:3000/api`.

## Pruebas y medición

```bash
cd backend
npm test             # 23 pruebas de seguridad con un PostgreSQL efímero (no necesita Docker)
npm run lint
npm run build && npm run bench   # mide memoria, CPU y latencia; escribe docs/rendimiento.md
```

Resultados actuales: [docs/seguridad.md](docs/seguridad.md) y [docs/rendimiento.md](docs/rendimiento.md). En resumen, la API arranca en menos de medio segundo, usa unos 88 MB en reposo y menos de 170 MB bajo carga, y acepta unas 16.000 inspecciones por segundo en lotes de 50.

## Roles

| Rol | Qué puede hacer en el portal y la API |
| --- | --- |
| Monitoreador | Registrar inspecciones (app móvil o web) |
| Supervisor | Registrar, ver indicadores, mapa de focos y listado |
| Gerencia | Solo lectura: indicadores, mapa y listado (ideal para docentes evaluadores) |
| Administrador | Todo lo anterior y ver las cuentas de usuario |

## API

| Método y ruta | Qué hace | Acceso |
| --- | --- | --- |
| `GET /api/health` | Estado del servidor y la base | Público |
| `POST /api/auth/login` | Devuelve el token JWT | Público |
| `GET /api/catalogos/ubicaciones` | Bloques, naves, camas y cuadros | Todos los roles |
| `GET /api/catalogos/plagas` | Plagas y niveles 0 a 4 | Todos los roles |
| `POST /api/inspecciones/sync` | Lote de hasta 200 inspecciones guardadas sin señal | Monitoreador, supervisor, administrador |
| `GET /api/inspecciones?bloque=&desde=&limite=` | Listado para el portal y el mapa | Supervisor, gerente, administrador |
| `GET /api/kpi` | Indicadores de los últimos 7 días | Supervisor, gerente, administrador |
| `GET /api/usuarios` | Cuentas y último acceso | Administrador |

## Cómo trabajamos con Git

- `main`: versiones entregables con etiqueta (`v0.1`, `v1.0`).
- `develop`: integración del equipo.
- `feature/<modulo>`: una funcionalidad por rama; se integra con pull request hacia `develop`.
- Commits con prefijo: `feat`, `fix`, `docs`, `test`, `refactor`.
- GitHub Actions corre tipos, lint, pruebas, auditoría de dependencias y build en cada push.

## Estructura

```
valentroses/
├── backend/            Next.js: API (src/app/api) + portal; db/ migraciones y datos; tests/; scripts/bench.mjs
├── app-ionic/          Ionic + Angular + Capacitor
├── app-kotlin/         Módulo nativo (sprint 4)
├── docs/               Informe del PI, plan, hoja de ruta, seguridad, rendimiento, guía
├── docker-compose.yml  PostgreSQL + PostGIS local
└── .github/workflows/  Integración continua
```

## Aviso sobre el informe

El informe oficial en `docs/proyecto-integrador/` todavía presenta resultados de un piloto que no se ha ejecutado. Hasta medirlos en la finca, deben redactarse como metas. Ver la sección «Alertas» de la hoja de ruta.
