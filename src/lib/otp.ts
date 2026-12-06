/**
 * OTP WhatsApp: pembuatan, penyimpanan ter-hash, batas percobaan, dan token
 * bukti verifikasi.
 *
 * Kolom `OtpVerification.otp` menyimpan `h1:<gagal>:<sha256>` sehingga kode
 * asli tidak pernah tersimpan polos dan jumlah tebakan salah ikut tercatat
 * tanpa mengubah skema database. Setelah MAX_FAILS tebakan salah, kode hangus.
 */

import crypto from "crypto";
import { db } from "@/lib/db";

export const OTP_TTL_MS = 5 * 60 * 1000;
const MAX_FAILS = 5;
const TOKEN_TTL_MS = 30 * 60 * 1000;

function secret(): string {
  const s = process.env.OTP_SECRET || process.env.ADMIN_TOKEN || "";
  if (!s) throw new Error("OTP_SECRET/ADMIN_TOKEN belum dikonfigurasi");
  return s;
}

/** Ubah 08xx / +628xx / 628xx menjadi bentuk kanonik 628xx. */
export function normalizeWa(raw: string): string | null {
  const digits = raw.replace(/[^0-9+]/g, "").replace(/^\+/, "");
  let n = digits;
  if (n.startsWith("0")) n = "62" + n.slice(1);
  if (!/^628[1-9][0-9]{6,11}$/.test(n)) return null;
  return n;
}

/** Semua bentuk penulisan nomor yang mungkin tersimpan di data lama. */
export function waVariants(canonical: string): string[] {
  const local = "0" + canonical.slice(2);
  return [canonical, "+" + canonical, local];
}

function hashOtp(nomor: string, otp: string): string {
  return crypto.createHmac("sha256", secret()).update(`${nomor}:${otp}`).digest("hex");
}

function encode(fails: number, hash: string) {
  return `h1:${fails}:${hash}`;
}

function decode(stored: string): { fails: number; hash: string } | null {
  const m = /^h1:(\d+):([0-9a-f]{64})$/.exec(stored);
  if (!m) return null;
  return { fails: Number(m[1]), hash: m[2] };
}

function safeEqualHex(a: string, b: string) {
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(Buffer.from(a, "hex"), Buffer.from(b, "hex"));
}

/** Buat OTP baru untuk nomor kanonik, hapus OTP lama. Mengembalikan kode polos. */
export async function issueOtp(nomor: string): Promise<string> {
  const otp = crypto.randomInt(0, 1_000_000).toString().padStart(6, "0");
  await db.$transaction([
    db.otpVerification.deleteMany({ where: { nomorWa: nomor } }),
    db.otpVerification.create({
      data: {
        nomorWa: nomor,
        otp: encode(0, hashOtp(nomor, otp)),
        expiresAt: new Date(Date.now() + OTP_TTL_MS),
      },
    }),
  ]);
  return otp;
}

/** Waktu (ms) sejak OTP terakhir dibuat untuk nomor ini, atau null. */
export async function lastOtpAgeMs(nomor: string): Promise<number | null> {
  const rec = await db.otpVerification.findFirst({
    where: { nomorWa: nomor },
    orderBy: { createdAt: "desc" },
    select: { createdAt: true },
  });
  return rec ? Date.now() - rec.createdAt.getTime() : null;
}

export type OtpCheck =
  | { ok: true }
  | { ok: false; reason: "missing" | "expired" | "wrong" | "locked"; left?: number };

/** Cek OTP. Benar: kode dihapus (sekali pakai). Salah: hitungan gagal naik. */
export async function consumeOtp(nomor: string, otp: string): Promise<OtpCheck> {
  const rec = await db.otpVerification.findFirst({
    where: { nomorWa: nomor },
    orderBy: { createdAt: "desc" },
  });
  if (!rec) return { ok: false, reason: "missing" };
  if (rec.expiresAt.getTime() < Date.now()) {
    await db.otpVerification.deleteMany({ where: { id: rec.id } });
    return { ok: false, reason: "expired" };
  }
  const parsed = decode(rec.otp);
  if (!parsed || parsed.fails >= MAX_FAILS) {
    await db.otpVerification.deleteMany({ where: { id: rec.id } });
    return { ok: false, reason: "locked" };
  }
  if (/^\d{6}$/.test(otp) && safeEqualHex(hashOtp(nomor, otp), parsed.hash)) {
    await db.otpVerification.deleteMany({ where: { id: rec.id } });
    return { ok: true };
  }
  const fails = parsed.fails + 1;
  if (fails >= MAX_FAILS) {
    await db.otpVerification.deleteMany({ where: { id: rec.id } });
    return { ok: false, reason: "locked" };
  }
  // Update bersyarat: dua tebakan bersamaan tidak bisa menimpa hitungan yang sama.
  await db.otpVerification.updateMany({
    where: { id: rec.id, otp: rec.otp },
    data: { otp: encode(fails, parsed.hash) },
  });
  return { ok: false, reason: "wrong", left: MAX_FAILS - fails };
}

export function otpErrorMessage(r: Exclude<OtpCheck, { ok: true }>): string {
  switch (r.reason) {
    case "missing":
      return "Kode OTP belum diminta atau sudah dipakai. Minta kode baru.";
    case "expired":
      return "Kode OTP sudah kedaluwarsa. Minta kode baru.";
    case "locked":
      return "Terlalu banyak percobaan salah. Minta kode baru.";
    case "wrong":
      return `Kode OTP salah. Sisa ${r.left} percobaan.`;
  }
}

/** Token bukti nomor sudah diverifikasi, dipakai /api/daftar. */
export function signWaToken(nomor: string): string {
  const exp = Date.now() + TOKEN_TTL_MS;
  const sig = crypto.createHmac("sha256", secret()).update(`wa:${nomor}:${exp}`).digest("hex");
  return `${exp}.${sig}`;
}

export function verifyWaToken(nomor: string, token: unknown): boolean {
  if (typeof token !== "string") return false;
  const [expStr, sig] = token.split(".");
  const exp = Number(expStr);
  if (!Number.isFinite(exp) || exp < Date.now() || !sig || !/^[0-9a-f]{64}$/.test(sig)) return false;
  const expected = crypto.createHmac("sha256", secret()).update(`wa:${nomor}:${exp}`).digest("hex");
  return safeEqualHex(sig, expected);
}
