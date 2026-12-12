# Plan Maestro — Proyecto Integrador 7mo Semestre (Grupo 4: ValentRoses)

**Tema Oficial (Matriz 01/12/2026):**  
*Aplicación móvil para el monitoreo, geolocalización de focos y control de plagas en cultivos florícolas de la empresa “Valentroses” en la ciudad de Tabacundo.*

**Integrantes (Grupo 4):**
- **Felipe Renato Ricaurte Solis** *(Coordinador)*
- **Angel Stalim Aucancela Tamay**
- **Guido Fernando Rea Valverde**

**Tutor:** Ing. Diego Paul Palma Rivera  
**Período Académico:** Octubre 2026 – Marzo 2027 *(Módulo de 9 semanas: 26 Oct – 27 Dic 2026)*  
**Plantilla Oficial:** `Tutorias/Plantila PI.docx` (**20 páginas exactas**)  
**Microsoft Planner (En vivo):** https://planner.cloud.microsoft/ui/web/plan/_D90q2W4ekKvlXuT2oAea2QABaRs/view/board?tid=db49f171-9aed-4477-afdc-bcab069eb75b

---

## 1. Mapa de Insumos Ya Desarrollados (Lo que YA tenemos listo)

| Sección de `Plantila PI.docx` | Extensión Oficial | Materia(s) que aportan | Archivo(s) Base Ya Desarrollados | Estado Actual |
| :--- | :---: | :--- | :--- | :---: |
| **Resumen + Palabras Clave** | ~0.5 pág (250 pal., pasado) | Doc. Científicos (S3, S6) | `documentos cientificos/Tareas/Actividad_03_Semana6_Articulo_Completo_Discusion_Conclusiones.docx` | 🟢 85% listo (ajustar a 250 palabras en pasado) |
| **Introducción** *(Antecedentes: 1 mundial, 1 Latam/EC, 1 local; Justificación 1 párrafo; Problema; Objetivos; Importancia)* | ~2.5 págs | Doc. Científicos (S4, S6) + Tutoría | `Actividad_04_Semana4_Introduccion_ProyectoIntegrador.docx` + `Actividad_03_Semana6...docx` + Matriz `01/12/2026` | 🟡 80% listo (verificar las 3 citas: mundial, nacional y local) |
| **Fundamentación Teórico–Metodológica** *(Marco teórico + Metodología, población y muestra)* | **6 páginas** | Doc. Científicos (S5) + Gobierno TI (S1–S4) + App Móviles (S1–S5) | `Actividad_03_Semana5_Materiales_Metodos_Resultados.docx` + `Entrega_1` y `Entrega_4` de Gobierno TI | 🟡 70% listo (unificar marco teórico de App Móvil, Seguridad, GCS y COBIT) |
| **Resultados** *(Integración de las 5 asignaturas + Tablas, figuras, arquitectura, prototipo móvil)* | **10 páginas** | **App Móviles + Gobierno TI + Seguridad Informática + GCS + Doc. Científicos** | `GRUPO 4_Entrega4_Proyecto_GobiernoTI.docx` (TOGAF/SLA/KPIs) + App móvil de Angel + `Actividad_03_Semana6...docx` | 🟠 45% listo (falta consolidar evidencias de App Móvil, Seguridad, GCS y COBIT) |
| **Conclusiones** *(Resultados vs. Objetivo General y Específicos)* | **1 página** | Doc. Científicos (S6) + Tutoría | `Actividad_03_Semana6_Articulo_Completo_Discusion_Conclusiones.docx` | 🟡 75% listo (alinear 1 a 1 con objetivos) |
| **Referencias Bibliográficas** *(15–20 citas, ≥50% últimos 5 años, APA)* | ~1 pág | Doc. Científicos (S2–S6) | Referencias acumuladas en `Actividad_03_Semana6` y `Gobierno TI` | 🟡 70% listo (auditar ≥50% entre 2022–2026) |
| **Anexos** *(Capturas App, arquitectura, BD, encuestas, Git/CI-CD)* | Variable | Todas las materias | Prototipo móvil + Diagramas TOGAF + Evidencia ValentRoses | 🔴 20% listo (recopilar capturas reales) |

---

## 2. Cronograma Integrado por Semanas (S6 a S9 — Dic 2026)

### 🔴 SEMANA 6 (30 Nov – 06 Dic 2026) — *Aprobación Verde en Matriz + Cierre Base Técnica*
- **[02/12/2026]** Revisar observación de Tutoría S6 (por qué Grupo 4 quedó en amarillo/rojo) y pasar a 🟢 **Verde** en la Matriz.
- **[04/12/2026]** **Gobierno TI — Taller 1.5 (Gobierno de TICs)** *(Vence 04/12)* → Reutilizar marco EDM/PBRM para sección Resultados del PI.
- **[05/12/2026]** **App Móviles (S5–S6):** Integrar y probar el prototipo móvil de ValentRoses (monitoreo fitosanitario, geolocalización de focos, modo offline/SQLite + sincronización API REST) y capturar pantallas/flujos.
- **[06/12/2026]** **Seguridad Informática & GCS:** Documentar controles aplicados a la app (JWT/RBAC, cifrado local, LOPDP) + estructura de repositorio Git (ramas, commits, versionamiento).

### 🟠 SEMANA 7 (07 Dic – 13 Dic 2026) — *Ensamblaje del Documento de 20 Páginas*
- **[09/12/2026]** **Gobierno TI — Taller 1.6 (COBIT) y Entrega 5 (Gobierno y Marcos)** *(Vencen 09/12)* → Integrar tabla de procesos COBIT/ISO 38500 en Resultados del PI.
- **[10/12/2026]** **Ensamblaje Borrador Completo en `Plantila PI.docx`:**
  - Unificar Introducción (3 antecedentes obligatorios) + Fundamentación Teórico-Metodológica (6 págs).
  - Completar **Resultados (10 págs)** articulando explícitamente las 5 asignaturas:
    1. *Aplicaciones Móviles:* Arquitectura móvil, pantallas, geolocalización y modo offline.
    2. *Gobierno de TI:* Diagnóstico AS-IS/TO-BE, Arquitectura Empresarial TOGAF, SLA/KPIs y COBIT para ValentRoses.
    3. *Seguridad Informática:* Autenticación, roles, integridad del dato fitosanitario y cumplimiento LOPDP.
    4. *Gestión de la Configuración de Software (GCS):* Flujo Git, control de versiones, trazabilidad y despliegue.
    5. *Construcción de Documentos Científicos:* Análisis estadístico/tablas pre-post y redacción APA.
- **[13/12/2026]** **Gobierno TI — Entrega 6 (Documento Final)** *(Vence 13/12)* + Revisión de referencias (15–20 citas APA, ≥50% últimos 5 años).

### 🟡 SEMANA 8 (14 Dic – 20 Dic 2026) — *Parcial II + Entrega Final y Defensa PI*
- **[15/12/2026]** Revisión final de formato (exactamente **20 páginas**, Resumen 250 palabras en pasado, tablas/figuras numeradas en APA, Anexos completos) en Tutoría S8.
- **[17/12/2026]** Preparación de diapositivas de defensa y demo en vivo (o video respaldo) de la app móvil de **ValentRoses**.
- **[18–20/12/2026]** **Evaluaciones Parcial II** (Aplicaciones Móviles, Gobierno TI, Documentos Científicos, Seguridad, GCS) + Entrega oficial del PI.

### 🟢 SEMANA 9 (21 Dic – 27 Dic 2026) — *Evaluaciones Finales y Cierre*
- **[21–27/12/2026]** **Evaluaciones Finales** acumulativas y cierre de actas del nivel Séptimo.
