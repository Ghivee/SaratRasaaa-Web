import { NextRequest, NextResponse } from "next/server";
import { consumeOtp, normalizeWa, otpErrorMessage, signWaToken } from "@/lib/otp";
import { getClientIp } from "@/lib/security";
import { rateLimit } from "@/lib/rate-limit";

/**
 * POST /api/otp/verify  { nomorWa, otp }
 * Benar: { success, otpToken }. Token ini wajib dikirim ke /api/daftar
 * sebagai bukti nomor kontak utama sudah terverifikasi.
 */
export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req) || "unknown";
    const rl = rateLimit(`otp-verify:${ip}`, 20, 10 * 60_000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Terlalu banyak percobaan. Coba lagi beberapa menit lagi." },
        { status: 429, headers: { "Retry-After": String(Math.ceil(rl.retryAfterMs / 1000)) } },
      );
    }

    const body = await req.json().catch(() => null);
    const nomor = typeof body?.nomorWa === "string" ? normalizeWa(body.nomorWa) : null;
    const otp = typeof body?.otp === "string" ? body.otp.trim() : "";
    if (!nomor || !otp) {
      return NextResponse.json({ error: "Nomor WhatsApp dan kode OTP wajib diisi." }, { status: 400 });
    }

    const result = await consumeOtp(nomor, otp);
    if (!result.ok) {
      return NextResponse.json({ error: otpErrorMessage(result) }, { status: 400 });
    }
    return NextResponse.json({ success: true, otpToken: signWaToken(nomor) });
  } catch (error) {
    console.error("[api/otp/verify]", error);
    return NextResponse.json({ error: "Terjadi kesalahan server." }, { status: 500 });
  }
}
