'use client';

import * as React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { MapPin, CalendarDays } from "lucide-react";
import type { ActiveEventSummary } from "./types";
import { fmtTanggal, parseTanggal, rupiah } from "./format";
import { cn } from "@/lib/utils";

interface HeroProps {
  activeEvent: ActiveEventSummary | null;
  onDaftar: () => void;
  onCekStatus?: () => void;
  loading?: boolean;
}

/** Sisa waktu menuju mulai event, diperbarui tiap menit (bukan tiap detik: cukup dan tenang). */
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

function EventTicket({ event, onDaftar }: { event: ActiveEventSummary; onDaftar: () => void }) {
  const sisa = useSisaWaktu(event.tanggal, event.waktuMulai);
  const penuh = event.sisaKuota <= 0;
  const terisi = Math.min(100, Math.round((event.terpakai / Math.max(1, event.kuotaMax)) * 100));
  const menipis = !penuh && event.sisaKuota <= Math.max(5, Math.ceil(event.kuotaMax * 0.15));

  return (
    <article
      aria-labelledby="tiket-judul"
      className="relative overflow-hidden rounded-xl bg-wine text-[#F9EEF2] shadow-[0_24px_60px_-28px_rgba(59,18,32,0.65)]"
    >
      <div className="p-5 sm:p-6">
        <div className="flex items-baseline justify-between gap-3 text-[0.8rem] text-[#E9C9D4]">
          <span>Pendaftaran dibuka</span>
          <span className="font-mono">{rupiah(event.harga)}{event.harga > 0 && " / orang"}</span>
        </div>
        <h2 id="tiket-judul" className="mt-2 font-display text-2xl leading-tight text-white sm:text-[1.75rem]">
          {event.judul}
        </h2>
        <dl className="mt-4 space-y-2 text-sm text-[#F3DDE5]">
          <div className="flex gap-2.5">
            <dt className="sr-only">Tanggal</dt>
            <CalendarDays className="mt-0.5 size-4 shrink-0 opacity-80" aria-hidden />
            <dd>
              {fmtTanggal(event.tanggal)}
              {event.waktuMulai ? `, ${event.waktuMulai} WIB` : ""}
            </dd>
          </div>
          <div className="flex gap-2.5">
            <dt className="sr-only">Lokasi</dt>
            <MapPin className="mt-0.5 size-4 shrink-0 opacity-80" aria-hidden />
            <dd>{event.lokasi}</dd>
          </div>
        </dl>
      </div>

      {/* Perforasi: motif identitas tiket */}
      <div className="ticket-notch relative" style={{ ["--notch-bg" as string]: "var(--paper)" }}>
        <div className="mx-5 border-t-2 border-dashed border-[#6E2C42]" />
      </div>

      <div className="grid gap-4 p-5 sm:grid-cols-[1fr_auto] sm:items-end sm:p-6">
        <div>
          {sisa && !sisa.lewat ? (
            <p className="font-mono text-sm text-white">
              <span className="text-xl font-semibold">{sisa.hari}</span> hari{" "}
              <span className="text-xl font-semibold">{sisa.jam}</span> jam{" "}
              <span className="text-xl font-semibold">{sisa.menit}</span> menit lagi
            </p>
          ) : (
            <p className="text-sm text-[#F3DDE5]">Hari pelaksanaan</p>
          )}
          <div className="mt-3">
            <div
              className="h-1.5 w-full overflow-hidden rounded-full bg-[#5A2236]"
              role="progressbar"
              aria-label="Kuota terisi"
              aria-valuenow={terisi}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div className="h-full rounded-full bg-[#F48FB1]" style={{ width: `${terisi}%` }} />
            </div>
            <p className={cn("mt-2 text-[0.8rem]", menipis ? "font-semibold text-[#FFD08A]" : "text-[#E9C9D4]")}>
              {penuh
                ? "Kuota penuh"
                : `Sisa ${event.sisaKuota} dari ${event.kuotaMax} tempat`}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onDaftar}
          disabled={penuh}
          className="inline-flex h-12 items-center justify-center rounded-md bg-white px-6 text-[0.95rem] font-semibold text-wine transition-colors hover:bg-[#FBE7EE] active:bg-[#F6D3DF] disabled:bg-[#6E2C42] disabled:text-[#E9C9D4]"
        >
          {penuh ? "Kuota penuh" : "Ambil tempat"}
        </button>
      </div>
    </article>
  );
}

function NoEventCard() {
  return (
    <div className="rounded-xl border border-line bg-card p-6">
      <p className="font-display text-xl text-ink">Belum ada pendaftaran yang dibuka.</p>
      <p className="mt-2 text-sm leading-relaxed text-ink-soft">
        Kegiatan berikutnya diumumkan lebih dulu di Instagram. Agenda yang sudah dijadwalkan ada di bawah.
      </p>
      <a
        href="https://instagram.com/saratrasaaa"
        target="_blank"
        rel="noopener noreferrer"
        className="mt-4 inline-flex h-11 items-center rounded-md border border-ink px-4 text-sm font-semibold text-ink hover:bg-ink hover:text-paper"
      >
        Ikuti @saratrasaaa
      </a>
    </div>
  );
}

function TicketSkeleton() {
  return (
    <div className="h-[340px] rounded-xl bg-paper-2" aria-busy="true" aria-label="Memuat event aktif">
      <span className="sr-only">Memuat event aktif</span>
    </div>
  );
}

/**
 * Hero beranda: kalimat misi dalam serif besar, foto kegiatan asli, dan tiket
 * event aktif sebagai titik fokus tunggal (satu-satunya blok gelap di layar).
 */
export function Hero({ activeEvent, onDaftar, onCekStatus, loading }: HeroProps) {
  const reduce = useReducedMotion();
  const enter = (delay: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 14 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] as const },
        };

  return (
    <section id="beranda" aria-labelledby="hero-judul" className="relative">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 pb-14 pt-8 sm:px-8 sm:pt-12 lg:grid-cols-[1.05fr_1fr] lg:gap-14 lg:pb-20 lg:pt-16">
        <div className="flex flex-col justify-center">
          <motion.p {...enter(0)} className="text-sm text-ink-soft">
            Komunitas relawan anak muda, Banjarnegara
          </motion.p>
          <motion.h1
            {...enter(0.05)}
            id="hero-judul"
            className="mt-4 text-balance font-display text-[2.6rem] font-medium leading-[1.03] text-ink sm:text-6xl lg:text-[3.9rem]"
          >
            Tangan kecil yang menggerakkan{" "}
            <em className="font-normal italic text-primary">kebaikan besar.</em>
          </motion.h1>
          <motion.p {...enter(0.12)} className="mt-6 max-w-[34rem] text-pretty text-base leading-relaxed text-ink-soft sm:text-lg">
            Kami datang ke panti asuhan, mengajar di sekolah, dan turun membersihkan lingkungan. Kamu cukup daftar,
            bayar lewat QRIS, lalu datang membawa tiket QR di HP.
          </motion.p>
          <motion.div {...enter(0.18)} className="mt-8 flex flex-wrap items-center gap-3">
            {activeEvent && activeEvent.sisaKuota > 0 ? (
              <button
                type="button"
                onClick={onDaftar}
                className="inline-flex h-12 items-center rounded-md bg-primary px-6 text-[0.95rem] font-semibold text-primary-foreground transition-colors hover:bg-[#B81850] active:bg-[#9F1546]"
              >
                Daftar {activeEvent.judul}
              </button>
            ) : (
              <a
                href="#agenda"
                className="inline-flex h-12 items-center rounded-md bg-ink px-6 text-[0.95rem] font-semibold text-paper hover:bg-[#33242A]"
              >
                Lihat agenda berikutnya
              </a>
            )}
            {onCekStatus && (
              <button
                type="button"
                onClick={onCekStatus}
                className="inline-flex h-12 items-center rounded-md px-4 text-[0.95rem] font-medium text-ink underline decoration-line decoration-2 underline-offset-[6px] hover:decoration-ink"
              >
                Sudah daftar? Cek status
              </button>
            )}
          </motion.div>
        </div>

        <motion.div {...enter(0.1)} className="relative">
          {/* Foto kegiatan asli, disusun tidak simetris */}
          <div className="grid grid-cols-5 grid-rows-[auto_auto] gap-3">
            <figure className="col-span-3 row-span-2 overflow-hidden rounded-xl bg-paper-2">
              <img
                src="/hero.jpeg"
                alt="Relawan SaratRasaaa duduk bersama anak-anak panti asuhan"
                width={1280}
                height={854}
                fetchPriority="high"
                className="h-full min-h-[300px] w-full object-cover sm:min-h-[380px]"
              />
            </figure>
            <figure className="col-span-2 overflow-hidden rounded-xl bg-paper-2">
              <img
                src="/hero4.jpg"
                alt="Anak-anak panti memegang bingkisan dari relawan"
                width={598}
                height={368}
                loading="lazy"
                className="aspect-[4/3] h-full w-full object-cover"
              />
            </figure>
            <figure className="col-span-2 overflow-hidden rounded-xl bg-paper-2">
              <img
                src="/hero2.jpeg"
                alt="Relawan SaratRasaaa berfoto ceria di halaman sekolah"
                width={1280}
                height={960}
                loading="lazy"
                className="aspect-[4/3] h-full w-full object-cover"
              />
            </figure>
          </div>
          <div className="relative z-10 -mt-16 ml-auto w-full max-w-[26rem] px-2 sm:-mt-24 sm:px-0 lg:-ml-10 lg:mr-auto">
            {loading ? <TicketSkeleton /> : activeEvent ? <EventTicket event={activeEvent} onDaftar={onDaftar} /> : <NoEventCard />}
          </div>
        </motion.div>
      </div>
    </section>
  );
}

export default Hero;
