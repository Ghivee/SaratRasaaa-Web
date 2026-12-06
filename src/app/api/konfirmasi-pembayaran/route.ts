import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getClientIp, withDbLock } from "@/lib/security";
import { rateLimit } from "@/lib/rate-limit";
import { checkPayment } from "@/lib/yobasepay";

/**
 * POST /api/konfirmasi-pembayaran  { kodeReferensi }
 *
 * Dipanggil halaman pembayaran saat menunggu QRIS dibayar. Server bertanya
 * sendiri ke YoBasePay memakai trxId yang tersimpan di database; klaim dari
 * browser tidak pernah dipercaya. Status hanya berubah ke `verified` kalau
 * YoBasePay bilang SUCCESS dan nominalnya cocok.
 *
 * 200: { ok, status: "verified" | "pending_payment" | "failed" | ... }
 */
export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req) || "unknown";
    const rl = rateLimit(`konfirmasi:${ip}`, 40, 60_000);
    if (!rl.allowed) {
      return NextResponse.json({ error: "Terlalu sering. Tunggu sebentar." }, { status: 429 });
    }

    const body = await req.json().catch(() => null);
    const kode = typeof body?.kodeReferensi === "string" ? body.kodeReferensi.trim().toUpperCase() : "";
    if (!/^SRT-[A-Z0-9]{6,8}$/.test(kode)) {
      return NextResponse.json({ error: "Kode referensi tidak valid." }, { status: 400 });
    }

    const pendaftar = await db.pendaftar.findUnique({
      where: { kodeReferensi: kode },
      select: { kodeReferensi: true, status: true, trxId: true, totalBayar: true },
    });
    if (!pendaftar) {
      return NextResponse.json({ error: "Pendaftaran tidak ditemukan." }, { status: 404 });
    }
    if (pendaftar.status !== "pending_payment" || !pendaftar.trxId) {
      return NextResponse.json({ ok: true, status: pendaftar.status });
    }

    const check = await checkPayment(pendaftar.trxId);
    if (!check.success) {
      return NextResponse.json({ ok: true, status: pendaftar.status, note: "Status pembayaran belum bisa dicek." });
    }
    if (check.status !== "SUCCESS") {
      return NextResponse.json({ ok: true, status: pendaftar.status, gateway: check.status });
    }
    if (check.amount !== undefined && check.amount !== pendaftar.totalBayar) {
      console.warn("[konfirmasi] nominal tidak cocok", kode, check.amount, pendaftar.totalBayar);
      return NextResponse.json({ ok: true, status: pendaftar.status, note: "Nominal tidak cocok, menunggu cek admin." });
    }

    const updated = await withDbLock(`pendaftar:${kode}`, async (tx) => {
      const res = await tx.pendaftar.updateMany({
        where: { kodeReferensi: kode, status: "pending_payment" },
        data: { status: "verified", verifiedAt: new Date() },
      });
      if (res.count > 0) {
        await tx.webhookLog.create({
          data: {
            ip,
            amount: pendaftar.totalBayar,
            signatureOk: true,
            ipOk: true,
            matchedKode: kode,
            reason: "verified_polling",
            rawPayload: JSON.stringify({ source: "server_check", trxId: pendaftar.trxId }),
          },
        });
      }
      return res.count > 0;
    });

    return NextResponse.json({ ok: true, status: "verified", justVerified: updated });
  } catch (err) {
    console.error("[api/konfirmasi-pembayaran]", err);
    return NextResponse.json({ error: "Terjadi kesalahan." }, { status: 500 });
  }
}
