# ValentRoses · App móvil (Ionic + Angular + Capacitor)

Instrucciones completas en el [README principal](../README.md).

```bash
npm install
npm start               # http://localhost:8100 (la API debe estar en http://localhost:3000)
npx cap add android     # solo la primera vez
npm run android:sync
npm run android:open
```

- `src/app/servicios/cola.service.ts`: guarda cada inspección en el teléfono y la envía cuando hay señal. Hoy usa Capacitor Preferences; en el sprint 3 pasa a SQLite.
- `src/environments/environment.ts`: URL de la API (emulador Android: `http://10.0.2.2:3000/api`).
