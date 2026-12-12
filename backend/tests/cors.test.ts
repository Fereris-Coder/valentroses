import { describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { proxy } from "@/proxy";

const pre = (origin: string) =>
  proxy(new NextRequest("http://localhost:3000/api/catalogos/plagas", { method: "OPTIONS", headers: { origin } }));

describe("CORS", () => {
  it("permite la app Ionic y Capacitor", () => {
    for (const o of ["http://localhost:8100", "capacitor://localhost"]) {
      const r = pre(o);
      expect(r.status).toBe(204);
      expect(r.headers.get("access-control-allow-origin")).toBe(o);
    }
  });

  it("rechaza orígenes desconocidos", () => {
    const r = pre("https://sitio-malicioso.example");
    expect(r.status).toBe(403);
    expect(r.headers.get("access-control-allow-origin")).toBeNull();
  });
});
