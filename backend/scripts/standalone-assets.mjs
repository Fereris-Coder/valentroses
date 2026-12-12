// next build (output: "standalone") no copia los archivos estáticos; este paso los agrega
// para poder ejecutar `node .next/standalone/server.js` en un servidor propio.
import { cpSync, existsSync } from "node:fs";
if (existsSync(".next/standalone")) {
  cpSync(".next/static", ".next/standalone/.next/static", { recursive: true });
  if (existsSync("public")) cpSync("public", ".next/standalone/public", { recursive: true });
}
