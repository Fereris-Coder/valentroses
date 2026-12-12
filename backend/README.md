# ValentRoses · API y portal (Next.js)

Instrucciones completas en el [README principal](../README.md).

```bash
cp .env.example .env
npm install
npm run db:setup   # tablas y datos de prueba (necesita la base de docker compose)
npm run dev        # http://localhost:3000
npm test           # pruebas de seguridad con PostgreSQL efímero
npm run build && npm run bench   # medición de recursos → ../docs/rendimiento.md
```
