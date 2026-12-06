import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { supabase } from "@/lib/supabase";
import { getClientIp } from "@/lib/security";
import { rateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

/**
 * GET /api/cron/keepalive
 *
 * Supabase paket gratis menjeda proyek setelah 7 hari tanpa aktivitas
 * database. Route ini menjalankan query ringan ke Postgres dan satu panggilan
 * ke Storage supaya proyek selalu dianggap aktif.
 *
 * Dipanggil oleh:
 *   - Vercel Cron setiap hari (lihat vercel.json), dan
 *   - GitHub Actions setiap 12 jam sebagai cadangan
 *     (.github/workflows/supabase-keepalive.yml).
 *
 * Kalau env CRON_SECRET diisi, permintaan wajib membawa
 * `Authorization: Bearer <CRON_SECRET>` (Vercel Cron mengirimnya otomatis).
 * Tanpa CRON_SECRET route tetap jalan karena isinya hanya `SELECT 1` dan
 * tidak membuka data apa pun; tetap dibatasi per IP.
 */
export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (secret && req.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }
  if (!secret) {
    const ip = getClientIp(req) || "unknown";
    if (!rateLimit(`keepalive:${ip}`, 6, 60 * 60_000).allowed) {
      return NextResponse.json({ ok: false, error: "rate_limited" }, { status: 429 });
    }
  }

  const started = Date.now();
  const result: { ok: boolean; db: string; storage: string; ms?: number; at: string } = {
    ok: false,
    db: "skipped",
    storage: "skipped",
    at: new Date().toISOString(),
  };

  try {
    await db.$queryRaw`SELECT 1`;
    await db.event.count();
    result.db = "ok";
  } catch (err) {
    console.error("[keepalive] database", err);
    result.db = "error";
  }

  if (supabase) {
    try {
      const { error } = await supabase.storage.from("uploads").list("", { limit: 1 });
      result.storage = error ? "error" : "ok";
    } catch {
      result.storage = "error";
    }
  }

  result.ok = result.db === "ok";
  result.ms = Date.now() - started;
  console.log("[keepalive]", JSON.stringify(result));
  return NextResponse.json(result, {
    status: result.ok ? 200 : 503,
    headers: { "Cache-Control": "no-store" },
  });
}
