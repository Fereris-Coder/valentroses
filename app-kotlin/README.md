# Módulo nativo Kotlin: captura GPS sin conexión

Este módulo se crea en el sprint 4 (responsable sugerido: Guido). Usa la **misma API** que la app Ionic, así que no hace falta otro backend.

## Crear el proyecto

1. Android Studio → **New Project** → *Empty Views Activity* → lenguaje Kotlin, SDK mínimo 26.
2. Nombre `ValentRosesCaptura`, paquete `ec.edu.uniandes.valentroses.captura`, ubicación: esta carpeta `app-kotlin/`.

## Dependencias sugeridas (`app/build.gradle.kts`)

```kotlin
implementation("com.squareup.retrofit2:retrofit:2.11.0")
implementation("com.squareup.retrofit2:converter-gson:2.11.0")
implementation("androidx.room:room-runtime:2.6.1")
implementation("androidx.room:room-ktx:2.6.1")
ksp("androidx.room:room-compiler:2.6.1")
implementation("com.google.android.gms:play-services-location:21.3.0")
implementation("androidx.work:work-runtime-ktx:2.9.1")
implementation("androidx.security:security-crypto:1.1.0-alpha06") // guardar el token cifrado
```

## Contrato con la API

```kotlin
interface ValentRosesApi {
    @POST("auth/login") suspend fun login(@Body body: LoginBody): LoginResp
    @GET("catalogos/ubicaciones") suspend fun ubicaciones(@Header("Authorization") bearer: String): UbicacionesResp
    @GET("catalogos/plagas") suspend fun plagas(@Header("Authorization") bearer: String): PlagasResp
    @POST("inspecciones/sync") suspend fun sync(@Header("Authorization") bearer: String, @Body lote: Lote): SyncResp
}

data class Inspeccion(
    val id: String,            // UUID.randomUUID().toString(): permite reenviar sin duplicar
    val cuadroId: Int,
    val plagaId: Int,
    val nivel: Int,            // 0 a 4
    val latitud: Double,
    val longitud: Double,
    val observacion: String?,  // máximo 500 caracteres
    val registradoEn: String   // ISO 8601 con zona, p. ej. Instant.now().toString()
)
data class Lote(val inspecciones: List<Inspeccion>) // máximo 200 por lote
```

## Flujo

1. Guardar cada inspección en Room con estado `PENDIENTE`.
2. Un `Worker` de WorkManager con restricción `NetworkType.CONNECTED` envía lotes de hasta 200 y marca `ENVIADA` lo que la API acepta.
3. Si la API responde 401, pedir login otra vez; si responde 422, revisar los catálogos descargados.

## URL de la API

- Emulador: `http://10.0.2.2:3000/api/`
- Teléfono real: `http://<IP de tu computadora>:3000/api/` (misma red Wi-Fi; arrancar el backend con `npm run dev -- -H 0.0.0.0`)
- Solo para pruebas locales con HTTP: `android:usesCleartextTraffic="true"` en el Manifest. Quitarlo antes de la entrega.
