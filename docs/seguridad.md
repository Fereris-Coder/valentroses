# Controles de seguridad y pruebas automáticas

Las 23 pruebas automáticas de `backend/tests/` se ejecutan contra un PostgreSQL real con `npm test` y en cada push mediante GitHub Actions. Todas pasaron el 12 de diciembre de 2026.

## Controles implementados en la API

| Control | Dónde | Qué evita |
| --- | --- | --- |
| Autenticación con JWT HS256, emisor y audiencia fijos, vence en 8 h | `src/lib/auth.ts` | Acceso sin sesión y tokens falsificados o reutilizados |
| Roles: monitoreador, supervisor, gerente (solo lectura) y administrador | `exigirRol()` en cada ruta | Que un monitoreador vea datos de toda la finca |
| Claves con bcrypt (costo 10); el hash nunca se devuelve | `api/auth/login` | Robo de claves si se filtra la base |
| Mismo mensaje y mismo tiempo de respuesta si el usuario no existe | `api/auth/login` | Descubrir qué correos tienen cuenta |
| Bloqueo de 15 min tras 5 intentos fallidos por IP y correo | `bloqueado()` / `registrarFallo()` | Fuerza bruta contra las claves |
| Validación estricta con zod (tipos, rangos, UUID, fechas, longitud) | Todas las rutas con datos de entrada | Datos basura e intentos de inyección |
| Consultas 100 % parametrizadas (`$1, $2…`) | `src/lib/db.ts` y rutas | Inyección SQL |
| Límite de 1 MB por petición y de 200 inspecciones por lote | `readJson()` y esquema del lote | Saturar el servidor con cuerpos enormes |
| Lote atómico: si un registro es inválido, no se guarda ninguno | `api/inspecciones/sync` | Datos a medias en la base |
| Idempotencia por UUID generado en el teléfono | `ON CONFLICT (id) DO NOTHING` | Duplicados cuando el teléfono reintenta sin señal |
| CORS solo para orígenes de la app (Ionic, Capacitor) | `src/proxy.ts` | Que otro sitio web use la API con la sesión del usuario |
| Cabeceras de seguridad (nosniff, X-Frame-Options, HSTS, Referrer-Policy) | `next.config.ts` | Clickjacking y otras técnicas del navegador |
| Auditoría de inicios de sesión, fallos y sincronizaciones con IP | Tabla `auditoria` | Falta de trazabilidad ante un incidente (COBIT DSS05, LOPDP) |
| Secretos solo en variables de entorno; `.env` fuera de Git | `.env.example`, `.gitignore` | Filtrar claves en el repositorio público |
| Dependencias sin vulnerabilidades conocidas (`npm audit`: 0) | `package.json` | Fallos heredados de librerías |

## Pruebas automáticas (`backend/tests/seguridad.test.ts` y `cors.test.ts`)

| Área | Casos probados | Resultado esperado |
| --- | --- | --- |
| Autenticación | Login válido sin exponer el hash; clave incorrecta y usuario inexistente con respuesta idéntica | 200 / 401 iguales |
| Inyección SQL | Tres cargas maliciosas en el correo, texto con `DELETE` y `<script>` en la observación, filtro `bloque` manipulado | Rechazo o texto guardado tal cual; tablas intactas |
| Fuerza bruta | 6 intentos fallidos desde la misma IP | 429 a partir del sexto, incluso con la clave correcta |
| Tokens | Alterado, firmado con otra clave, vencido, `alg: none`, basura, ausente | 401 en todos |
| Roles | Monitoreador contra listado y KPI; supervisor y administrador | 403 / 200 |
| Validación | Nivel 9, latitud 200, longitud −500, id no UUID, observación de 501 caracteres, cuadro con texto, lote de 201, lote vacío, fecha futura | 400 en todos |
| Integridad | Cuadro inexistente dentro de un lote válido | 422 y nada guardado |
| Idempotencia | El mismo lote enviado dos veces | La segunda vez: 0 insertadas, 3 duplicadas |
| Concurrencia | 10 lotes simultáneos con un pool de 5 conexiones | Todos 200 en menos de 3 s |
| Tamaño | Cuerpo de 1,1 MB y JSON malformado | 413 / 400 |
| CORS | App Ionic y Capacitor frente a un sitio desconocido | 204 / 403 |
| Auditoría | Registro de la sincronización con el rol del usuario | Fila presente |

## Pendiente para la materia de Seguridad Informática

- Cifrar la base local del teléfono (SQLCipher con `@capacitor-community/sqlite`) en el sprint 5.
- HTTPS obligatorio al desplegar (lo da Vercel o un proxy inverso con certificado).
- Rotación de `JWT_SECRET` y tokens de refresco si el turno en campo dura más de 8 h.
- Limitador de intentos compartido (Redis o la propia base) si se usa más de un servidor.
- Matriz de riesgos y pruebas con OWASP ZAP sobre el despliegue.
