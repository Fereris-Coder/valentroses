import { NextResponse, type NextRequest } from "next/server";

// Orígenes permitidos: app Ionic en el navegador, Capacitor en Android/iOS y el propio portal.
function origenesPermitidos() {
  return (process.env.CORS_ORIGINS ?? "http://localhost:8100,http://localhost,capacitor://localhost,https://localhost")
    .split(",")
    .map((o) => o.trim())
    .filter(Boolean);
}

export function proxy(req: NextRequest) {
  const origin = req.headers.get("origin");
  const permitido = origin && origenesPermitidos().includes(origin) ? origin : null;

  if (req.method === "OPTIONS") {
    const res = new NextResponse(null, { status: permitido ? 204 : 403 });
    if (permitido) {
      res.headers.set("Access-Control-Allow-Origin", permitido);
      res.headers.set("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
      res.headers.set("Access-Control-Allow-Headers", "Authorization,Content-Type");
      res.headers.set("Access-Control-Max-Age", "600");
      res.headers.set("Vary", "Origin");
    }
    return res;
  }

  const res = NextResponse.next();
  if (permitido) {
    res.headers.set("Access-Control-Allow-Origin", permitido);
    res.headers.set("Vary", "Origin");
  }
  return res;
}

export const config = { matcher: "/api/:path*" };
