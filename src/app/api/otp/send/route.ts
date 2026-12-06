import { NextRequest, NextResponse } from "next/server";
import { sendFonnteMessage } from "@/lib/fonnte";
import { db } from "@/lib/db";
import { issueOtp, lastOtpAgeMs, normalizeWa } from "@/lib/otp";
import { getClientIp } from "@/lib/security";
import { rateLimit } from "@/lib/rate-limit";

const RESEND_COOLDOWN_MS = 60_000;

/**
 * POST /api/otp/send  { nomorWa }
 * Kirim OTP 6 digit lewat WhatsApp. Dibatasi per IP dan per nomor supaya
 * endpoint ini tidak bisa dipakai untuk membanjiri nomor orang lain
 * (dan menghabiskan kuota Fonnte).
 */
export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req) || "unknown";
    const rl = rateLimit(`otp-send:${ip}`, 5, 10 * 60_000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Terlalu banyak permintaan OTP dari perangkat ini. Coba lagi beberapa menit lagi." },
        { status: 429, headers: { "Retry-After": String(Math.ceil(rl.retryAfterMs / 1000)) } },
      );
    }

    const body = await req.json().catch(() => null);
    const nomor = typeof body?.nomorWa === "string" ? normalizeWa(body.nomorWa) : null;
    if (!nomor) {
      return NextResponse.json(
        { error: "Nomor WhatsApp tidak valid. Contoh: 081234567890." },
        { status: 400 },
      );
    }

    const age = await lastOtpAgeMs(nomor);
    if (age !== null && age < RESEND_COOLDOWN_MS) {
      const wait = Math.ceil((RESEND_COOLDOWN_MS - age) / 1000);
      return NextResponse.json(
        { error: `Tunggu ${wait} detik sebelum meminta kode baru.`, retryAfter: wait },
        { status: 429, headers: { "Retry-After": String(wait) } },
      );
    }

    const otp = await issueOtp(nomor);
    const message = `Kode verifikasi SaratRasaaa kamu: *${otp}*\n\nBerlaku 5 menit. Jangan bagikan kode ini ke siapa pun, termasuk panitia.`;
    const sent = await sendFonnteMessage(nomor, message);
    if (!sent) {
      // Kirim gagal: hapus kode supaya pengguna bisa langsung mencoba lagi.
      await db.otpVerification.deleteMany({ where: { nomorWa: nomor } }).catch(() => {});
      return NextResponse.json(
        { error: "Pesan WhatsApp gagal terkirim. Pastikan nomor aktif di WhatsApp, lalu coba lagi." },
        { status: 502 },
      );
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[api/otp/send]", error);
    return NextResponse.json({ error: "Terjadi kesalahan server." }, { status: 500 });
  }
}
