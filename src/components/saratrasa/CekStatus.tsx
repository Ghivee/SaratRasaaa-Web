'use client';

/**
 * CekStatus, IDOR-safe status check page (brief §4.3, security fix #5).
 *
 * Two lookup modes, gated by Tabs:
 *   - "kode"        → single input for kode referensi (SRT-XXXXXX).
 *   - "kombinasi"   → nomor HP + nama depan (HP-only search is rejected
 *                     server-side by `validateStatusLookup` in
 *                     src/lib/security.ts, this is the IDOR fix).
 *
 * The "kombinasi" mode includes a helper line explaining WHY the nama depan
 * is required (user-facing security transparency).
 *
 * Fetches GET /api/cek-status with the right params and renders:
 *   - 200 → status-based result (pending_payment | verified | rejected).
 *   - 404 → warm "not found" card with a Search icon.
 *   - 400 → toast the server error message.
 *   - other → toast a generic retry message.
 *
 * The "verified" branch renders <TicketCard />, the signature element.
 */

import * as React from "react";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatIDR } from "@/lib/saratrasa";

import type { PendaftarResult } from "./types";
import { TicketCard } from "./TicketCard";
import { TicketSkeleton } from "./Skeleton";
import { VolunteerHistory } from "./VolunteerHistory";

interface CekStatusProps {
  /** Optional initial kode to prefill (e.g. from a URL param). */
  initialKode?: string;
}

type LookupMode = "kode" | "otp";

export function CekStatus({ initialKode }: CekStatusProps) {
  const [mode, setMode] = React.useState<LookupMode>("kode");
  const [kode, setKode] = React.useState(initialKode ?? "");
  const [kontak, setKontak] = React.useState("");
  const [otpInput, setOtpInput] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [sendingOtp, setSendingOtp] = React.useState(false);
  const [otpSent, setOtpSent] = React.useState(false);
  const [result, setResult] = React.useState<PendaftarResult | null>(null);
  const [notFound, setNotFound] = React.useState(false);
  const [historyOpen, setHistoryOpen] = React.useState(false);
  const [resendCooldown, setResendCooldown] = React.useState(0);

  React.useEffect(() => {
    if (resendCooldown > 0) {
      const timer = window.setTimeout(() => setResendCooldown((c) => c - 1), 1000);
      return () => window.clearTimeout(timer);
    }
  }, [resendCooldown]);

  // Prefill from URL param (or any parent-supplied value).
  React.useEffect(() => {
    if (initialKode) {
      setMode("kode");
      setKode(initialKode.toUpperCase());
    }
  }, [initialKode]);

  function validateKodeMode(): string | null {
    const k = kode.trim().toUpperCase();
    if (!k) {
      toast.error("Masukkan kode referensi terlebih dahulu.");
      return null;
    }
    return k;
  }

  async function handleSendOtp() {
    if (!kontak.trim()) {
      toast.error("Masukkan nomor HP terlebih dahulu.");
      return;
    }
    setSendingOtp(true);
    try {
      const res = await fetch("/api/otp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nomorWa: kontak.trim() }),
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data?.success) {
        toast.success(`Kode OTP dikirim ke ${kontak.trim()}`);
        setOtpSent(true);
        setResendCooldown(60);
      } else {
        toast.error(data?.error || "Gagal mengirim OTP.");
      }
    } catch (err) {
      console.error("[CekStatus] send otp error", err);
      toast.error("Terjadi kesalahan.");
    } finally {
      setSendingOtp(false);
    }
  }

  function validateOtpMode():
    | { kontak: string; otp: string }
    | null {
    const ko = kontak.trim();
    const ot = otpInput.trim();
    if (!ko || !ot || ot.length !== 6) {
      toast.error("Nomor HP dan 6 digit OTP wajib diisi.");
      return null;
    }
    return { kontak: ko, otp: ot };
  }

  /** Muat ulang memakai kode referensi (OTP sekali pakai tidak dipakai ulang). */
  async function reloadByKode(k: string) {
    try {
      const res = await fetch(`/api/cek-status?kode=${encodeURIComponent(k)}`, { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as { pendaftar: PendaftarResult };
        setResult(data.pendaftar);
      }
    } catch {
      /* biarkan data lama */
    }
  }

  async function handleCek(e?: React.FormEvent) {
    e?.preventDefault();
    setLoading(true);
    setResult(null);
    setNotFound(false);

    try {
      const params = new URLSearchParams();
      if (mode === "kode") {
        const k = validateKodeMode();
        if (!k) {
          setLoading(false);
          return;
        }
        params.set("kode", k);
      } else {
        const v = validateOtpMode();
        if (!v) {
          setLoading(false);
          return;
        }
        params.set("kontak", v.kontak);
        params.set("otp", v.otp);
      }

      const res = await fetch(`/api/cek-status?${params.toString()}`);

      if (res.status === 200) {
        const data = (await res.json()) as { pendaftar: PendaftarResult };
        setResult(data.pendaftar);
        return;
      }

      if (res.status === 404) {
        setNotFound(true);
        return;
      }

      if (res.status === 400) {
        let msg: string | null = null;
        try {
          const data = (await res.json()) as { error?: string };
          msg = data.error ?? null;
        } catch {
          /* swallow parse error */
        }
        toast.error(msg ?? "Input tidak valid.");
        return;
      }

      toast.error("Terjadi kesalahan. Coba lagi ya.");
    } catch (err) {
      console.error("[CekStatus]", err);
      toast.error("Terjadi kesalahan. Coba lagi ya.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="mx-auto w-full max-w-2xl px-5 py-10 sm:py-14" aria-labelledby="cek-judul">
      <header className="mb-8">
        <h1 id="cek-judul" className="font-display text-4xl text-ink sm:text-5xl">
          Cek status & tiket
        </h1>
        <p className="mt-3 text-ink-soft">
          Masukkan kode referensi dari halaman pembayaran. Lupa kodenya? Pakai nomor WhatsApp yang didaftarkan.
        </p>
      </header>

      <Tabs value={mode} onValueChange={(v) => setMode(v as LookupMode)} className="w-full">
        <TabsList className="grid w-full grid-cols-2 bg-paper-2">
          <TabsTrigger value="kode" className="h-9 data-[state=active]:bg-card data-[state=active]:font-semibold data-[state=active]:text-ink">
            Pakai kode referensi
          </TabsTrigger>
          <TabsTrigger value="otp" className="h-9 data-[state=active]:bg-card data-[state=active]:font-semibold data-[state=active]:text-ink">
            Pakai nomor WhatsApp
          </TabsTrigger>
        </TabsList>

        <form onSubmit={handleCek} className="mt-6 rounded-xl border border-line bg-card p-5 sm:p-6">
          <TabsContent value="kode" className="mt-0 space-y-2">
            <Label htmlFor="kode">Kode referensi</Label>
            <Input
              id="kode"
              value={kode}
              onChange={(e) => setKode(e.target.value.toUpperCase())}
              placeholder="SRT-XXXXXX"
              className="h-12 font-mono text-lg tracking-wider"
              autoComplete="off"
              spellCheck={false}
              maxLength={20}
              aria-describedby="kode-bantuan"
            />
            <p id="kode-bantuan" className="text-sm text-ink-soft">
              Diawali <span className="font-mono">SRT-</span> lalu 6 huruf/angka.
            </p>
          </TabsContent>

          <TabsContent value="otp" className="mt-0 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="kontak">Nomor WhatsApp</Label>
              <div className="flex gap-2">
                <Input
                  id="kontak"
                  value={kontak}
                  onChange={(e) => { setKontak(e.target.value); setOtpSent(false); setOtpInput(""); }}
                  placeholder="08xxxxxxxxxx"
                  inputMode="tel"
                  autoComplete="tel"
                  maxLength={20}
                  disabled={otpSent}
                  className="h-12"
                />
                {otpSent ? (
                  <Button type="button" variant="outline" onClick={() => { setOtpSent(false); setOtpInput(""); }} className="h-12 shrink-0">
                    Ganti nomor
                  </Button>
                ) : (
                  <Button type="button" onClick={handleSendOtp} disabled={sendingOtp || kontak.length < 9} className="h-12 shrink-0 px-5">
                    {sendingOtp ? <Loader2 className="size-4 animate-spin" aria-hidden /> : null}
                    {sendingOtp ? "Mengirim" : "Kirim kode"}
                  </Button>
                )}
              </div>
            </div>
            {otpSent && (
              <div className="space-y-2">
                <Label htmlFor="otpInput">Kode 6 digit dari WhatsApp</Label>
                <Input
                  id="otpInput"
                  value={otpInput}
                  onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  placeholder="000000"
                  maxLength={6}
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  className="h-12 text-center font-mono text-2xl tracking-[0.4em]"
                  autoFocus
                />
                <button
                  type="button"
                  onClick={handleSendOtp}
                  disabled={sendingOtp || resendCooldown > 0}
                  className="text-sm font-medium text-ink underline underline-offset-4 disabled:text-ink-soft disabled:no-underline"
                >
                  {resendCooldown > 0 ? `Kirim ulang dalam ${resendCooldown} detik` : "Kirim ulang kode"}
                </button>
              </div>
            )}
          </TabsContent>

          {(mode === "kode" || otpSent) && (
            <Button
              type="submit"
              size="lg"
              disabled={loading || (mode === "otp" && otpInput.length !== 6)}
              className="mt-5 w-full"
            >
              {loading && <Loader2 className="size-4 animate-spin" aria-hidden />}
              {loading ? "Mencari pendaftaran" : "Tampilkan status"}
            </Button>
          )}
        </form>
      </Tabs>

      <p className="mt-5 text-sm text-ink-soft">
        Pernah ikut beberapa kegiatan?{" "}
        <button type="button" onClick={() => setHistoryOpen(true)} className="font-semibold text-ink underline underline-offset-4">
          Lihat semua riwayat pendaftaranmu
        </button>
      </p>

      <VolunteerHistory open={historyOpen} onOpenChange={setHistoryOpen} initialKontak={kontak} />

      <div aria-live="polite">
        {loading && (
          <div className="mt-8" aria-busy="true">
            <TicketSkeleton />
          </div>
        )}
        {notFound && <NotFoundCard mode={mode} onLihatRiwayat={() => setHistoryOpen(true)} />}
        {result && (
          <div className="mt-8">
            <ResultView pendaftar={result} onReload={() => reloadByKode(result.kodeReferensi)} />
          </div>
        )}
      </div>
    </section>
  );
}

function NotFoundCard({ mode, onLihatRiwayat }: { mode: LookupMode; onLihatRiwayat: () => void }) {
  return (
    <div className="mt-8 rounded-xl border border-line bg-card p-6" role="status">
      <p className="font-display text-xl text-ink">Pendaftaran tidak ditemukan</p>
      <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-ink-soft">
        {mode === "kode" ? (
          <>
            <li>Periksa lagi 6 karakter setelah <span className="font-mono">SRT-</span>. Huruf O dan angka 0 tidak dipakai.</li>
            <li>Kode ada di halaman pembayaran dan pesan WhatsApp konfirmasi.</li>
          </>
        ) : (
          <li>Gunakan nomor WhatsApp kontak utama (peserta pertama) saat mendaftar.</li>
        )}
      </ul>
      <Button type="button" variant="outline" onClick={onLihatRiwayat} className="mt-5">
        Cari lewat riwayat pendaftaran
      </Button>
    </div>
  );
}

function StatusHeader({ label, tone, kode }: { label: string; tone: "ok" | "wait" | "bad" | "muted"; kode: string }) {
  const cls = {
    ok: "bg-[#E3F2EA] text-success",
    wait: "bg-[#FBEBD3] text-pending",
    bad: "bg-[#F8E1E2] text-rejected",
    muted: "bg-paper-2 text-ink-soft",
  }[tone];
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <span className={`rounded-full px-3 py-1 text-sm font-semibold ${cls}`}>{label}</span>
      <span className="font-mono text-sm text-ink-soft">{kode}</span>
    </div>
  );
}

/** Unggah foto diri peserta yang belum punya foto (dipakai panitia saat check-in). */
function SelfieUploader({ pendaftar, onDone }: { pendaftar: PendaftarResult; onDone: () => void }) {
  const [busy, setBusy] = React.useState<number | null>(null);
  const missing = (pendaftar.peserta ?? []).filter((p) => !p.fotoDiriUrl && p.urutan);
  if (missing.length === 0) return null;

  async function upload(urutan: number, file: File) {
    if (!["image/jpeg", "image/png"].includes(file.type)) return toast.error("Foto harus JPG atau PNG.");
    if (file.size > 2 * 1024 * 1024) return toast.error("Ukuran foto maksimal 2 MB.");
    setBusy(urutan);
    try {
      const dataUrl = await new Promise<string>((res, rej) => {
        const r = new FileReader();
        r.onload = () => res(r.result as string);
        r.onerror = () => rej(new Error("baca"));
        r.readAsDataURL(file);
      });
      const res = await fetch("/api/upload-selfie", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kodeReferensi: pendaftar.kodeReferensi, urutan, file: dataUrl }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error(data?.error || "Gagal");
      toast.success("Foto tersimpan.");
      onDone();
    } catch (e) {
      toast.error(e instanceof Error && e.message !== "baca" ? e.message : "Foto gagal diunggah. Coba lagi.");
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="rounded-xl border border-dashed border-input bg-card p-5">
      <p className="font-semibold text-ink">Foto diri belum lengkap</p>
      <p className="mt-1 text-sm text-ink-soft">Panitia memakai foto ini untuk mencocokkan peserta saat check-in.</p>
      <ul className="mt-4 divide-y divide-line">
        {missing.map((p) => (
          <li key={p.id} className="flex items-center justify-between gap-3 py-3">
            <span className="text-sm text-ink">{p.namaLengkap}</span>
            <label className="inline-flex h-10 items-center rounded-md border border-input px-3 text-sm font-semibold text-ink hover:bg-paper-2 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-primary">
              {busy === p.urutan ? "Mengunggah" : "Pilih foto"}
              <input
                type="file"
                accept="image/jpeg,image/png"
                capture="user"
                className="sr-only"
                disabled={busy !== null}
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  e.target.value = "";
                  if (f && p.urutan) upload(p.urutan, f);
                }}
              />
            </label>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ResultView({ pendaftar, onReload }: { pendaftar: PendaftarResult; onReload: () => void }) {
  const [checking, setChecking] = React.useState(false);

  async function cekBayar() {
    setChecking(true);
    try {
      const res = await fetch("/api/konfirmasi-pembayaran", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kodeReferensi: pendaftar.kodeReferensi }),
      });
      const data = await res.json().catch(() => null);
      if (data?.status === "verified") {
        toast.success("Pembayaran diterima. Tiketmu sudah aktif.");
        onReload();
      } else {
        toast.info("Pembayaran belum masuk.");
      }
    } finally {
      setChecking(false);
    }
  }

  if (pendaftar.status === "verified") {
    return (
      <div className="space-y-5">
        <StatusHeader label="Lunas, tiket aktif" tone="ok" kode={pendaftar.kodeReferensi} />
        <TicketCard pendaftar={pendaftar} />
        <SelfieUploader pendaftar={pendaftar} onDone={onReload} />
      </div>
    );
  }

  if (pendaftar.status === "pending_payment") {
    return (
      <div className="space-y-5">
        <StatusHeader label="Menunggu pembayaran" tone="wait" kode={pendaftar.kodeReferensi} />
        <div className="rounded-xl border border-line bg-card p-5 sm:p-6">
          <p className="text-sm text-ink-soft">{pendaftar.event.judul}</p>
          <p className="mt-1 font-mono text-3xl font-semibold text-ink">{formatIDR(pendaftar.totalBayar)}</p>
          <p className="mt-2 text-sm text-ink-soft">
            Bayar persis sesuai nominal ini. Status berubah otomatis beberapa saat setelah pembayaran berhasil.
          </p>
          {pendaftar.qrImageUrl && (
            <img
              src={pendaftar.qrImageUrl}
              alt={`QRIS pembayaran ${pendaftar.kodeReferensi}`}
              width={240}
              height={240}
              className="mx-auto mt-5 size-60 rounded-md border border-line bg-white p-2"
            />
          )}
          <Button type="button" onClick={cekBayar} disabled={checking} className="mt-5 w-full" size="lg">
            {checking && <Loader2 className="size-4 animate-spin" aria-hidden />}
            {checking ? "Memeriksa" : "Saya sudah bayar, periksa sekarang"}
          </Button>
        </div>
        <SelfieUploader pendaftar={pendaftar} onDone={onReload} />
      </div>
    );
  }

  if (pendaftar.status === "failed") {
    return (
      <div className="space-y-4 rounded-xl border border-line bg-card p-5 sm:p-6">
        <StatusHeader label="Kedaluwarsa" tone="muted" kode={pendaftar.kodeReferensi} />
        <p className="text-ink">
          Waktu pembayaran untuk pendaftaran ini sudah habis, jadi tempatnya dilepas untuk orang lain.
        </p>
        <p className="text-sm text-ink-soft">
          Kalau kamu sudah membayar tetapi status ini muncul, kirim DM ke{" "}
          <a href="https://instagram.com/saratrasaaa" target="_blank" rel="noopener noreferrer" className="font-semibold text-ink underline underline-offset-4">
            @saratrasaaa
          </a>{" "}
          dengan menyertakan kode di atas dan bukti pembayaran.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4 rounded-xl border border-line bg-card p-5 sm:p-6">
      <StatusHeader label="Ditolak panitia" tone="bad" kode={pendaftar.kodeReferensi} />
      {pendaftar.catatanAdmin && (
        <div>
          <p className="text-sm font-semibold text-ink">Catatan panitia</p>
          <p className="mt-1 text-ink">{pendaftar.catatanAdmin}</p>
        </div>
      )}
      <p className="text-sm text-ink-soft">
        Butuh penjelasan? Hubungi{" "}
        <a href="https://instagram.com/saratrasaaa" target="_blank" rel="noopener noreferrer" className="font-semibold text-ink underline underline-offset-4">
          @saratrasaaa
        </a>
        .
      </p>
    </div>
  );
}

export default CekStatus;
