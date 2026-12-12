# Proyecto Integrador ValentRoses — Recapitulación de la primera fase y hoja de ruta

**Corte:** 11 de diciembre de 2026 · **Elaborado por:** Felipe Renato Ricaurte Solis (Coordinador, Grupo 4)

> Documento de trabajo para todo el equipo. Resume lo que dejó la primera fase del semestre, lo que falta y cómo construir el software desde cero articulado con las materias de la segunda fase.

---

## 1. Punto de partida

El proyecto ValentRoses tiene el documento escrito pero **no tiene software**: no existe código de la app, de la API ni del portal. Todo lo que sigue sirve para construirlo desde cero sin perder lo ya trabajado en la primera fase.

- **Tema oficial (Matriz del 01/12/2026):** Aplicación móvil para el monitoreo, geolocalización de focos y control de plagas en cultivos florícolas de la empresa ValentRoses, en Tabacundo.
- **Objetivo general de la matriz:** desarrollar una aplicación móvil para el monitoreo fitosanitario, con geolocalización de focos y control de plagas, que registre incidencias en tiempo real desde los invernaderos y mejore las decisiones agronómicas.
- **Grupo 4:** Felipe Renato Ricaurte Solis (coordinador), Angel Stalim Aucancela Tamay y Guido Fernando Rea Valverde. Tutor: Ing. Diego Paul Palma Rivera.
- **Asignaturas integradas según la matriz:** Aplicaciones Móviles, Gobierno de las TI, Construcción de Documentos Científicos, Gestión de la Configuración de Software y Seguridad Informática.
- **Lo que ya existe:** el documento oficial de 14 páginas, el plan maestro, el planner del grupo, las seis entregas de Gobierno de TI y el artículo científico de la semana 7.
- **Lo que falta:** la aplicación, su backend, las pruebas reales en la finca y, por tanto, los resultados medidos.

## 2. Lo que aporta cada materia de la primera fase

| Materia (docente) | Objetivo del sílabo, en corto | Lo que ya está hecho en el repositorio | Pieza que aporta al proyecto |
| --- | --- | --- | --- |
| Aplicaciones Móviles, SOF08AMO (Ing. Fausto Viscaino) | Desarrollar apps móviles con herramientas actuales, integradas a servicios web RESTful con autenticación y cifrado | 1er parcial: Android nativo con Kotlin, Volley, PHP y MySQL (proyecto Agenda con CRUD). 2do parcial: Ionic con Angular y Capacitor (calculadora S5; rutas y almacenamiento con Preferences, S6) | La app de campo: pantallas, navegación, almacenamiento local (SQLite) y consumo de una API REST |
| Gobierno de las TI, SOF07GTI (Ing. Enrique Villalta) | Evaluar el rol de las TI en la estrategia de la empresa con marcos y normas: COBIT, ISO 38500, SLA, costeo, arquitectura empresarial | Talleres 1.1 a 1.8 y entregas 1 a 6: diagnóstico AS-IS/TO-BE, organigrama de TI, RACI, EDM/PBRM, procesos COBIT priorizados, SLA y costeo ABC | El modelo de gobierno de la solución: quién decide, qué procesos COBIT se aplican, qué SLA y KPI se miden |
| Construcción de Documentos Científicos, SOF08CDC (Ing. Susana Arias) | Redactar documentos científicos con rigor, citación APA y ética de la investigación | Título, resumen y palabras clave (S3); introducción (S4); materiales, métodos y resultados (S5); discusión y conclusiones (S6); artículo completo (S7) | La estructura del informe, el diseño del estudio pre-post y las referencias |
| Tutoría del proyecto (Ing. Diego Palma) | Guiar el informe de 20 páginas con la plantilla oficial | Tema aprobado en la matriz y plantilla `Tutorias/Plantila PI.docx` | El formato de entrega y la defensa |

Vinculación (frontend del GAD de Ibarra) es otro proyecto, pero dejó práctica en Angular, Scrum y Git que sirve aquí.

## 3. Lo que exige el proyecto integrador

| Sección de la plantilla | Extensión | Requisito clave |
| --- | --- | --- |
| Resumen y palabras clave | 1 párrafo de 250 palabras | En pasado; objetivo, métodos, resultados y conclusiones; 3 a 5 palabras clave |
| Introducción | Unas 2,5 páginas | Antecedentes con 1 cita mundial, 1 latinoamericana o nacional y 1 local; justificación; problema; objetivos; importancia |
| Fundamentación teórico-metodológica | 6 páginas | Marco teórico actualizado; modalidad, métodos, técnicas, instrumentos y población-muestra |
| Resultados | 10 páginas | Resultados de la investigación y cómo cada asignatura se integró en la solución; tablas, figuras y análisis |
| Conclusiones | 1 página | Resultados frente al objetivo general y a cada objetivo específico |
| Referencias | 15 a 20 | APA; al menos el 50 % de los últimos cinco años |
| Anexos | Los necesarios | Capturas, arquitectura, base de datos, encuestas |

## 4. Alertas antes de seguir

1. **Resultados que no se han medido.** El informe oficial y el artículo de la semana 7 presentan como reales un piloto de 120 inspecciones, una reducción del 98,5 % en el tiempo de reporte (p < 0,001), 30/30 pruebas de seguridad y un SUS de 85,2. Sin app no pudo haber piloto. Mientras no haya mediciones, hay que redactarlas como **metas o hipótesis** y reemplazarlas por datos reales tras el piloto.
2. **Referencias sin verificar.** No se encontraron Fernández-Pérez et al. (2024) ni Vallejo-Silva y Morales (2024). Revisar también Mendoza-Ponce et al. (2023) y los DOI. Si no existen, cambiarlas: son las citas mundial y local que exige la plantilla.
3. **Tecnología distinta en cada documento.** El informe dice Kotlin nativo + .NET 8 + SQL Server; la matriz anterior decía «multiplataforma»; el 2do parcial de Aplicaciones Móviles enseña Ionic + Angular + Capacitor. Hay que elegir una sola.
4. **Nombre de la autoridad fitosanitaria.** El informe dice Agrocalidad; hoy los trámites aparecen bajo la Agencia de Regulación y Control Fito y Zoosanitario. Confirmar el nombre vigente antes de citarlo.

## 5. Conexión con la segunda fase

Según la matriz, las materias integradas que aún no tienen carpeta son **Gestión de la Configuración de Software (GCS)** y **Seguridad Informática** (por confirmar).

| Materia | Qué toma de la primera fase | Qué debe producir para el proyecto |
| --- | --- | --- |
| Gestión de la Configuración de Software | COBIT BAI06 y BAI10 definidos en Gobierno de TI; flujo Git del repositorio | Repositorio con ramas por módulo, convención de commits, versiones etiquetadas, tablero, integración continua y bitácora de cambios |
| Seguridad Informática | COBIT APO13 y DSS04; objetivo de autenticación y cifrado de Aplicaciones Móviles; LOPDP | Login con token, roles, cifrado local, validación de entradas, matriz de riesgos y pruebas de seguridad reales |
| Documentos Científicos (semanas 8 y 9) | Artículo completo de la semana 7 | Artículo listo para revisión, con resultados reales |
| Gobierno de TI (Taller 1.8 y parcial II) | Entregas 1 a 6 | KPI y SLA convertidos en requisitos del sistema |

Cada materia nueva es una capa del mismo software: GCS controla cómo cambia el código; Seguridad, cómo se protege; Gobierno de TI, qué se mide; Documentos Científicos, cómo se reporta.

## 6. Arquitectura propuesta

| Capa | Tecnología propuesta | Qué hace | Materia |
| --- | --- | --- | --- |
| App de campo | Ionic + Angular + Capacitor (SQLite, Geolocation, Camera) | Registro por bloque, nave, cama y cuadro; plaga y nivel; GPS y foto; guarda sin señal y sincroniza | Aplicaciones Móviles |
| API REST | .NET 8 (informe) o Node.js — decidir | Login con token, catálogos, recepción de lotes, reportes | Aplicaciones Móviles y Seguridad |
| Base de datos | SQL Server (informe) o MySQL (clases) — decidir | Catálogo único, inspecciones, usuarios, auditoría | Gobierno de TI |
| Portal de supervisores | Angular | Mapa de focos, tablero de KPI, reportes | Gobierno de TI |
| Repositorio y entrega | GitHub: ramas, pull requests, etiquetas, GitHub Actions | Control de cambios y compilación automática | GCS |
| Seguridad transversal | JWT, roles, HTTPS, cifrado local, consultas parametrizadas, respaldos | Protege datos y accesos; LOPDP | Seguridad Informática |

Flujo: el monitoreador registra en el invernadero → la app guarda en SQLite como «pendiente» → al haber conexión envía el lote a la API → la API valida, guarda y marca como sincronizado → el portal muestra el foco en el mapa.

## 7. Hoja de ruta por sprints (1 semana cada uno)

| Sprint | Meta | Entregables | Responsable sugerido | Materia |
| --- | --- | --- | --- | --- |
| 0 — Arranque | Decidir tecnología y montar el repositorio de código | Decisiones cerradas; carpetas `app/`, `api/`, `portal/`; ramas `main` y `develop`; tablero | Felipe | GCS |
| 1 — Base de datos | Modelar la finca y las inspecciones | Modelo E-R; scripts SQL; catálogos | Guido | Gobierno de TI |
| 2 — API y login | Exponer catálogos e inspecciones con seguridad | Endpoints REST; JWT y roles; Swagger | Guido y Felipe | Seguridad |
| 3 — App offline | Registrar sin señal | Login, registro, GPS, foto; SQLite; cola de sincronización | Angel | Aplicaciones Móviles |
| 4 — Portal y mapa | Que el supervisor vea los focos | Mapa por bloque; KPI; exportar reporte | Felipe | Gobierno de TI |
| 5 — Seguridad y pruebas | Probar lo que el informe promete | Cifrado local; pruebas de entradas inválidas y accesos; matriz de riesgos | Guido | Seguridad |
| 6 — Piloto en la finca | Medir de verdad | Inspecciones antes y después; encuesta SUS; datos para Resultados; versión v1.0 | Todo el equipo | Documentos Científicos |

El permiso de ValentRoses para el piloto hay que pedirlo ya.

## 8. Entorno local

1. Instalar Node.js 20 LTS o superior, Git y Android Studio (con emulador).
2. `npm i -g @angular/cli @ionic/cli`
3. Clonar el repositorio de código del proyecto (uno nuevo, aparte de 7mo-U) y entrar a su carpeta.
4. Crear la app (solo una persona, sprint 0): `ionic start valentroses-app tabs --type=angular --capacitor`
5. Plugins: `npm i @capacitor-community/sqlite @capacitor/geolocation @capacitor/camera @capacitor/preferences`
6. Navegador: `ionic serve`
7. Android: `ionic build` → `npx cap add android` → `npx cap sync` → `npx cap open android`
8. Trabajar en rama propia: `git checkout -b feature/<modulo>`, `git push` y pull request hacia `develop`.

## 9. Decisiones del equipo (11/12/2026)

Guía de ejecución local publicada: **https://valentroses-guia-local.vercel.app** (copia en `Proyecto_Integrador_ValentRoses/guia-ejecucion-local/index.html`).

- [x] **Apps móviles:** Ionic + Angular + Capacitor como app principal; Kotlin para un módulo nativo puntual (captura GPS sin conexión). Ambas consumen la misma API.
- [x] **Backend y portal:** Next.js sobre Node.js — responsable Felipe (líder).
- [x] **Base de datos:** PostgreSQL + PostGIS (Docker en local; Supabase o Neon en la nube).
- [x] **Contacto con la finca:** Angel.
- [ ] **Repositorio de código:** crear uno aparte para el software; 7mo-U queda para documentos.
- [ ] **Corrección del informe:** cifras del piloto a metas; cambiar referencias no verificables.
- [ ] **Acceso a la finca:** quién gestiona el permiso y las fechas del piloto.
- [ ] **Materias de la segunda fase:** confirmar GCS y Seguridad Informática.
