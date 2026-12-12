import { query } from "@/lib/db";
import { json } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await query("SELECT 1");
    return json({ ok: true, db: "ok" });
  } catch {
    return json({ ok: false, db: "sin conexión" }, 503);
  }
}
