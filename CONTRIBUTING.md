# Cómo colaborar en ValentRoses

## Antes de empezar una tarea

1. Elige una tarea del [backlog](https://github.com/Fereris-Coder/valentroses/issues) del sprint actual y asígnatela.
2. Actualiza tu copia: `git checkout develop && git pull`.
3. Crea tu rama: `git checkout -b feature/<numero>-<descripcion-corta>` (ejemplo: `feature/14-mapa-focos`).

## Mientras trabajas

- Commits pequeños con prefijo: `feat`, `fix`, `docs`, `test`, `refactor`, `chore`.
  Ejemplo: `feat(app): guardar foto en la cola offline (#10)`.
- Antes de subir, en `backend/`: `npm run typecheck && npm run lint && npm test`.
- En `app-ionic/`: `npm run build`.
- Nunca subas `.env`, claves, ni datos reales de la finca o de personas.

## Al terminar

1. `git push -u origin feature/...`
2. Abre un pull request hacia `develop` y completa la plantilla.
3. Escribe `Closes #<numero>` en la descripción para cerrar la tarea al integrar.
4. Otro integrante revisa y aprueba; la revisión automática (CI) debe estar en verde.

## Versiones

- `develop` se integra en `main` al cerrar cada sprint.
- Cada integración en `main` lleva etiqueta: `v0.1` (sprint 1), `v0.2`… y `v1.0` para la entrega final.

## Evidencias para las materias

Guarda capturas, informes de pruebas y mediciones en `docs/evidencias/<sprint>/`. Son la base de la sección de Resultados del informe y de las entregas de Gestión de la Configuración y Seguridad Informática.
