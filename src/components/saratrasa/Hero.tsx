'use client';

import * as React from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import type { ActiveEventSummary } from "./types";
import { fmtTanggal, parseTanggal, rupiah } from "./format";
import { cn } from "@/lib/utils";

interface HeroProps {
  activeEvent: ActiveEventSummary | null;
  onDaftar: () => void;
  onCekStatus?: () => void;
  loading?: boolean;
}

/** Sisa waktu menuju mulai event, diperbarui tiap 30 detik (cukup untuk tampilan hari/jam/menit). */
function useSisaWaktu(tanggal?: string, jam?: string | null) {
  const target = React.useMemo(() => {
    if (!tanggal) return null;
    const d = parseTanggal(tanggal);
    if (!d) return null;
    const m = /^(\d{1,2}):(\d{2})/.exec(jam || "");
    if (m) d.setHours(Number(m[1]), Number(m[2]));
    return d.getTime();
  }, [tanggal, jam]);
  const [now, setNow] = React.useState<number | null>(null);
  React.useEffect(() => {
    setNow(Date.now());
    const t = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => window.clearInterval(t);
  }, []);
  if (!target || now === null) return null;
  const diff = Math.max(0, target - now);
  return {
    hari: Math.floor(diff / 86_400_000),
    jam: Math.floor((diff % 86_400_000) / 3_600_000),
    menit: Math.floor((diff % 3_600_000) / 60_000),
    lewat: diff === 0,
  };
}

function Angka({ n, satuan }: { n: number; satuan: string }) {
  return (
    <div>
      <dd className="font-display text-[2.5rem] font-medium leading-none tracking-[-0.04em] text-white tabular-nums">
        {String(n).padStart(2, "0")}
      </dd>
      <dt className="mt-1.5 text-[0.8125rem] text-[#E2BFCC]">{satuan}</dt>
    </div>
  );
}

/**
 * Kartu event aktif. Satu-satunya blok gelap di hero supaya mata langsung
 * menemukan aksi utama. Garis putus-putus = motif sobekan tiket.
 */
function EventTicket({ event, onDaftar }: { event: ActiveEventSummary; onDaftar: () => void }) {
  const sisa = useSisaWaktu(event.tanggal, event.waktuMulai);
  const penuh = event.sisaKuota <= 0;
  const terisi = Math.min(100, Math.round((event.terpakai / Math.max(1, event.kuotaMax)) * 100));
  const menipis = !penuh && event.sisaKuota <= Math.max(5, Math.ceil(event.kuotaMax * 0.15));

  return (
    <article aria-labelledby="tiket-judul" className="overflow-hidden rounded-2xl bg-wine text-[#F9EEF2]">
      <div className="p-6 sm:p-7">
        <div className="flex items-center justify-between gap-3 text-[0.8125rem] text-[#E2BFCC]">
          <span>Pendaftaran dibuka</span>
          <span className="tabular-nums">
            {rupiah(event.harga)}
            {event.harga > 0 && " / orang"}
          </span>
        </div>
        <h2 id="tiket-judul" className="mt-4 font-display text-[1.75rem] font-medium leading-[1.1] tracking-[-0.03em] text-white">
          {event.judul}
        </h2>
        <p className="mt-3 text-[0.95rem] leading-relaxed text-[#F3DDE5]">
          {fmtTanggal(event.tanggal)}
          {event.waktuMulai ? `, ${event.waktuMulai} WIB` : ""}
          <br />
          {event.lokasi}
        </p>
      </div>

      <div className="mx-6 border-t border-dashed border-[#76344B] sm:mx-7" aria-hidden />

      <div className="p-6 sm:p-7">
        {sisa && !sisa.lewat ? (
          <dl className="grid grid-cols-3 gap-4" aria-label="Waktu menuju kegiatan">
            <Angka n={sisa.hari} satuan="hari" />
            <Angka n={sisa.jam} satuan="jam" />
            <Angka n={sisa.menit} satuan="menit" />
          </dl>
        ) : (
          <p className="font-display text-2xl text-white">Hari pelaksanaan</p>
        )}

        <div className="mt-6">
          <div
            className="h-1 w-full overflow-hidden rounded-full bg-[#5A2236]"
            role="progressbar"
            aria-label="Kuota terisi"
            aria-valuenow={terisi}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div className="h-full rounded-full bg-[#F48FB1]" style={{ width: `${terisi}%` }} />
          </div>
          <p className={cn("mt-2.5 text-[0.8125rem]", menipis ? "font-semibold text-[#FFD08A]" : "text-[#E2BFCC]")}>
            {penuh ? "Kuota penuh" : `Sisa ${event.sisaKuota} dari ${event.kuotaMax} tempat`}
          </p>
        </div>

        <button
          type="button"
          onClick={onDaftar}
          disabled={penuh}
          className="mt-6 inline-flex h-12 w-full items-center justify-center rounded-full bg-white text-[0.975rem] font-semibold text-wine transition-colors hover:bg-[#FBE7EE] active:bg-[#F6D3DF] disabled:bg-[#5A2236] disabled:text-[#E2BFCC]"
        >
          {penuh ? "Kuota penuh" : "Ambil tempat"}
        </button>
      </div>
    </article>
  );
}

function NoEventCard() {
  return (
    <div className="rounded-2xl border border-line bg-card p-6 sm:p-7">
      <p className="font-display text-[1.5rem] font-medium leading-tight tracking-[-0.03em] text-ink">
        Pendaftaran berikutnya belum dibuka.
      </p>
      <p className="mt-3 text-[0.95rem] leading-relaxed text-ink-soft">
        Jadwal kegiatan selalu diumumkan lebih dulu di Instagram. Nyalakan notifikasi supaya tidak ketinggalan kuota.
      </p>
      <a
        href="https://instagram.com/saratrasaaa"
        target="_blank"
        rel="noopener noreferrer"
        className="mt-5 inline-flex h-11 items-center rounded-full border border-ink px-5 text-sm font-semibold text-ink transition-colors hover:bg-ink hover:text-paper"
      >
        Ikuti @saratrasaaa
      </a>
    </div>
  );
}

/**
 * Hero beranda. Judul besar sebagai pusat tipografi, lalu baris aksi di kiri
 * dan kartu event di kanan, kemudian foto kegiatan asli dalam ukuran lebar
 * tanpa tertutup elemen lain (wajah relawan & anak-anak adalah isi utamanya).
 */
export function Hero({ activeEvent, onDaftar, onCekStatus, loading }: HeroProps) {
  const reduce = useReducedMotion();
  const enter = (delay: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 18 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] as const },
        };

  const bisaDaftar = !!activeEvent && activeEvent.sisaKuota > 0;

  return (
    <section id="beranda" aria-labelledby="hero-judul" className="pb-16 pt-10 sm:pt-14 lg:pb-24 lg:pt-20">
      <div className="wrap">
        <div className="grid gap-x-12 gap-y-10 lg:grid-cols-12 lg:items-end">
          <div className="hero-head lg:col-span-8">
            <motion.p {...enter(0)} className="t-label">
              Komunitas relawan anak muda di Banjarnegara
            </motion.p>
            <motion.h1 {...enter(0.05)} id="hero-judul" className="t-hero mt-5 text-ink">
              Tangan kecil yang menggerakkan kebaikan besar.
            </motion.h1>
            <motion.p {...enter(0.12)} className="t-lead mt-7 max-w-[36rem] text-pretty text-ink-soft lg:mt-9">
              Kami datang ke panti asuhan, mengajar di sekolah, dan turun membersihkan lingkungan. Kamu cukup daftar,
              bayar lewat QRIS, lalu datang membawa tiket QR di HP.
            </motion.p>
            <motion.div {...enter(0.18)} className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3">
              {bisaDaftar ? (
                <button
                  type="button"
                  onClick={onDaftar}
                  className="inline-flex h-13 items-center rounded-full bg-primary px-7 text-base font-semibold text-primary-foreground transition-colors hover:bg-[#B81850] active:bg-[#9F1546]"
                >
                  Daftar jadi relawan
                </button>
              ) : (
                <a
                  href="#history"
                  className="inline-flex h-13 items-center rounded-full bg-ink px-7 text-base font-semibold text-paper transition-colors hover:bg-[#33242A]"
                >
                  Lihat kegiatan kami
                </a>
              )}
              {onCekStatus && (
                <button
                  type="button"
                  onClick={onCekStatus}
                  className="inline-flex h-13 items-center text-base font-medium text-ink underline decoration-[#C9B4BB] decoration-1 underline-offset-[7px] transition-colors hover:decoration-ink"
                >
                  Sudah daftar? Cek status
                </button>
              )}
            </motion.div>
          </div>

          <motion.div {...enter(0.15)} className="lg:col-span-4">
            {loading ? (
              <div className="h-[380px] rounded-2xl bg-paper-2" aria-busy="true">
                <span className="sr-only">Memuat event aktif</span>
              </div>
            ) : activeEvent ? (
              <EventTicket event={activeEvent} onDaftar={onDaftar} />
            ) : (
              <NoEventCard />
            )}
          </motion.div>
        </div>

        <motion.div {...enter(0.22)} className="mt-12 grid grid-cols-2 gap-3 sm:gap-4 lg:mt-16 lg:grid-cols-12">
          <figure className="relative col-span-2 aspect-[4/3] overflow-hidden rounded-2xl bg-paper-2 sm:aspect-[16/9] lg:col-span-8 lg:row-span-2 lg:aspect-auto lg:min-h-[34rem]">
            <Image
              src="/hero.jpeg"
              alt="Relawan SaratRasaaa duduk bersama anak-anak panti asuhan"
              fill
              priority
              sizes="(min-width: 1024px) 66vw, 100vw"
              className="object-cover"
            />
          </figure>
          <figure className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-paper-2 lg:col-span-4 lg:aspect-auto">
            <Image
              src="/hero2.jpeg"
              alt="Relawan SaratRasaaa berfoto ceria di halaman sekolah"
              fill
              sizes="(min-width: 1024px) 33vw, 50vw"
              className="object-cover"
            />
          </figure>
          <figure className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-paper-2 lg:col-span-4 lg:aspect-auto">
            <Image
              src="/hero4.jpg"
              alt="Anak-anak panti memegang bingkisan dari relawan"
              fill
              sizes="(min-width: 1024px) 33vw, 50vw"
              className="object-cover"
            />
          </figure>
        </motion.div>
      </div>
    </section>
  );
}

export default Hero;
