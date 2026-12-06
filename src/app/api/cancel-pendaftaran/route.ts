import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getClientIp } from "@/lib/security";
import { rateLimit } from "@/lib/rate-limit";
import { checkPayment } from "@/lib/yobasepay";

/** Batas aman: tanpa jawaban YoBasePay, pendaftaran baru boleh dibatalkan setelah ini. */
const FALLBACK_EXPIRY_MS = 60 * 60 * 1000;

/**
 * POST /api/cancel-pendaftaran  { kodeReferensi }
 * Membatalkan pendaftaran yang waktu bayarnya habis, sehingga kuota kembali.
 * Hanya berlaku kalau YoBasePay menyatakan transaksi EXPIRED/FAILED (atau
 * pendaftaran sudah lewat 1 jam tanpa pembayaran). Pendaftaran yang ternyata
 * sudah dibayar justru diverifikasi, bukan dibatalkan.
 */
export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req) || "unknown";
    if (!rateLimit(`cancel:${ip}`, 10, 60_000).allowed) {
      return NextResponse.json({ error: "Terlalu sering. Tunggu sebentar." }, { status: 429 });
    }
    const body = await req.json().catch(() => null);
    const kode = typeof body?.kodeReferensi === "string" ? body.kodeReferensi.trim().toUpperCase() : "";
    if (!kode) return NextResponse.json({ error: "kodeReferensi diperlukan." }, { status: 400 });

    const p = await db.pendaftar.findUnique({ where: { kodeReferensi: kode } });
    if (!p) return NextResponse.json({ error: "Pendaftar tidak ditemukan." }, { status: 404 });
    if (p.status !== "pending_payment") {
      return NextResponse.json({ success: true, status: p.status });
    }

    let expired = Date.now() - p.createdAt.getTime() > FALLBACK_EXPIRY_MS;
    if (p.trxId) {
      const check = await checkPayment(p.trxId);
      if (check.success && check.status === "SUCCESS") {
        await db.pendaftar.updateMany({
          where: { kodeReferensi: kode, status: "pending_payment" },
          data: { status: "verified", verifiedAt: new Date() },
        });
        return NextResponse.json({ success: true, status: "verified" });
      }
      if (check.success && (check.status === "EXPIRED" || check.status === "FAILED")) expired = true;
    }
    if (!expired) {
      return NextResponse.json({ error: "Waktu pembayaran belum habis." }, { status: 409 });
    }

    await db.pendaftar.updateMany({
      where: { kodeReferensi: kode, status: "pending_payment" },
      data: { status: "failed", catatanAdmin: "Waktu pembayaran habis (otomatis)." },
    });
    return NextResponse.json({ success: true, status: "failed" });
  } catch (err) {
    console.error("[api/cancel-pendaftaran]", err);
    return NextResponse.json({ error: "Terjadi kesalahan di server." }, { status: 500 });
  }
}
