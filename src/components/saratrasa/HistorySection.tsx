'use client';

import * as React from "react";
import { MapPin } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import type { HistoryEvent } from "./types";
import { bagianTanggal, fmtTanggal } from "./format";
import { cn } from "@/lib/utils";

interface HistorySectionProps {
  events: HistoryEvent[];
  loading: boolean;
  onDaftarActive?: () => void;
}

/** Foto milik event itu sendiri saja; tidak ada foto pengganti yang menyesatkan. */
function coverOf(e: HistoryEvent): string | null {
  return e.fotoCover || e.fotoDok?.[0] || null;
}

function Cover({ e, className }: { e: HistoryEvent; className?: string }) {
  const src = coverOf(e);
  const t = bagianTanggal(e.tanggal);
  if (!src) {
    return (
      <div className={cn("flex flex-col justify-end bg-paper-2 p-5", className)} aria-hidden>
        <span className="font-display text-5xl leading-none text-ink">{t.hari}</span>
        <span className="mt-1 text-sm uppercase text-ink-soft">{t.bulan} {t.tahun}</span>
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={`Dokumentasi ${e.judul}`}
      loading="lazy"
      width={1200}
      height={800}
      className={cn("bg-paper-2 object-cover", className)}
    />
  );
}

/**
 * Riwayat aksi: event terakhir ditampilkan besar (foto + rekap), event lama
 * sebagai daftar ringkas. Klik membuka rekap lengkap + dokumentasi.
 */
export function HistorySection({ events, loading }: HistorySectionProps) {
  const [openId, setOpenId] = React.useState<string | null>(null);
  const active = events.find((e) => e.id === openId) ?? null;
  const [first, ...rest] = events;

  return (
    <section id="history" aria-labelledby="history-judul" className="border-t border-line">
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 lg:py-24">
        <h2 id="history-judul" className="font-display text-3xl text-ink sm:text-4xl">
          Yang sudah kami kerjakan
        </h2>

        {loading && (
          <div className="mt-8 grid gap-6 lg:grid-cols-2" aria-busy="true" aria-label="Memuat riwayat">
            <div className="aspect-[3/2] rounded-xl bg-paper-2" />
            <div className="space-y-3 pt-2">
              <div className="h-7 w-2/3 rounded bg-paper-2" />
              <div className="h-4 w-1/2 rounded bg-paper-2" />
              <div className="h-4 w-full rounded bg-paper-2" />
            </div>
          </div>
        )}

        {!loading && events.length === 0 && (
          <p className="mt-6 max-w-xl text-ink-soft">
            Rekap kegiatan muncul di sini setelah event pertama selesai dan dokumentasinya diunggah panitia.
          </p>
        )}

        {!loading && first && (
          <>
            <article className="mt-8 grid gap-6 lg:grid-cols-[1.15fr_1fr] lg:gap-10">
              <button
                type="button"
                onClick={() => setOpenId(first.id)}
                className="group overflow-hidden rounded-xl text-left"
                aria-label={`Buka rekap ${first.judul}`}
              >
                <Cover e={first} className="aspect-[3/2] w-full transition-transform duration-500 group-hover:scale-[1.02]" />
              </button>
              <div className="flex flex-col justify-center">
                <p className="text-sm text-ink-soft">{fmtTanggal(first.tanggal)}</p>
                <h3 className="mt-2 font-display text-2xl text-ink sm:text-3xl">{first.judul}</h3>
                <p className="mt-2 flex items-center gap-1.5 text-sm text-ink-soft">
                  <MapPin className="size-3.5" aria-hidden /> {first.lokasi}
                </p>
                {first.recap && (
                  <p className="mt-5 line-clamp-5 whitespace-pre-line text-[1.02rem] leading-relaxed text-ink">{first.recap}</p>
                )}
                <button
                  type="button"
                  onClick={() => setOpenId(first.id)}
                  className="mt-6 inline-flex h-11 w-fit items-center rounded-md border border-ink px-4 text-sm font-semibold text-ink hover:bg-ink hover:text-paper"
                >
                  Baca rekap lengkap
                </button>
              </div>
            </article>

            {rest.length > 0 && (
              <ul className="mt-12 grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
                {rest.map((e) => (
                  <li key={e.id}>
                    <button
                      type="button"
                      onClick={() => setOpenId(e.id)}
                      className="group block w-full text-left"
                    >
                      <div className="overflow-hidden rounded-xl">
                        <Cover e={e} className="aspect-[4/3] w-full transition-transform duration-500 group-hover:scale-[1.03]" />
                      </div>
                      <p className="mt-3 text-sm text-ink-soft">{fmtTanggal(e.tanggal, { day: "numeric", month: "long", year: "numeric" })}</p>
                      <h3 className="mt-1 font-display text-xl text-ink group-hover:underline group-hover:underline-offset-4">{e.judul}</h3>
                      {e.recap && <p className="mt-1 line-clamp-2 text-sm text-ink-soft">{e.recap}</p>}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </div>

      <Dialog open={!!active} onOpenChange={(o) => !o && setOpenId(null)}>
        <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-2xl">
          {active && (
            <>
              <DialogHeader>
                <DialogTitle className="font-display text-2xl">{active.judul}</DialogTitle>
                <DialogDescription>
                  {fmtTanggal(active.tanggal)} · {active.lokasi}
                </DialogDescription>
              </DialogHeader>
              {active.recap ? (
                <p className="whitespace-pre-line leading-relaxed text-ink">{active.recap}</p>
              ) : (
                <p className="text-ink-soft">Rekap kegiatan ini belum ditulis panitia.</p>
              )}
              {active.fotoDok?.length > 0 && (
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {active.fotoDok.map((src, i) => (
                    <a key={src + i} href={src} target="_blank" rel="noopener noreferrer" className="overflow-hidden rounded-md">
                      <img src={src} alt={`Dokumentasi ${active.judul} ${i + 1}`} loading="lazy" width={400} height={300} className="aspect-[4/3] w-full object-cover" />
                    </a>
                  ))}
                </div>
              )}
              {active.linkGmaps && (
                <a href={active.linkGmaps} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-ink underline underline-offset-4">
                  Lihat lokasi di Google Maps
                </a>
              )}
            </>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}

export default HistorySection;
