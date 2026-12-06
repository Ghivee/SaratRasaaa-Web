'use client';

import * as React from "react";
import Image from "next/image";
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

interface HistorySectionProps {
  events: HistoryEvent[];
  loading: boolean;
  onDaftarActive?: () => void;
}

/** Foto milik event itu sendiri saja; tidak ada foto pengganti yang menyesatkan. */
function coverOf(e: HistoryEvent): string | null {
  return e.fotoCover || e.fotoDok?.[0] || null;
}

function Cover({ e, sizes }: { e: HistoryEvent; sizes: string }) {
  const src = coverOf(e);
  const t = bagianTanggal(e.tanggal);
  if (!src) {
    return (
      <div className="absolute inset-0 flex flex-col justify-end bg-paper-2 p-6" aria-hidden>
        <span className="font-display text-[4rem] font-light leading-none tracking-[-0.05em] text-ink">{t.hari}</span>
        <span className="mt-2 text-sm text-ink-soft">{t.bulan} {t.tahun}</span>
      </div>
    );
  }
  return (
    <Image
      src={src}
      alt={`Dokumentasi ${e.judul}`}
      fill
      sizes={sizes}
      className="object-cover transition-transform duration-700 ease-out-soft group-hover:scale-[1.04]"
    />
  );
}

/**
 * Riwayat aksi sebagai deretan foto potret: kegiatan adalah isi utamanya,
 * jadi fotonya dibuat besar. Di HP menjadi deret geser horizontal supaya
 * halaman tidak memanjang; di layar lebar menjadi kisi.
 * Klik membuka rekap lengkap + dokumentasi.
 */
export function HistorySection({ events, loading }: HistorySectionProps) {
  const [openId, setOpenId] = React.useState<string | null>(null);
  const active = events.find((e) => e.id === openId) ?? null;
  const tahunPertama = events.length ? bagianTanggal(events[events.length - 1].tanggal).tahun : "";

  return (
    <section id="history" aria-labelledby="history-judul">
      <div className="wrap py-20 lg:py-28">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
          <h2 id="history-judul" className="t-h2 max-w-[14ch] text-balance text-ink">
            Yang sudah kami kerjakan
          </h2>
          {!loading && events.length > 0 && (
            <p className="text-[0.95rem] text-ink-soft">
              {events.length} kegiatan{tahunPertama ? ` sejak ${tahunPertama}` : ""}
            </p>
          )}
        </div>

        {loading && (
          <div className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4" aria-busy="true" aria-label="Memuat riwayat">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="aspect-[4/5] rounded-2xl bg-paper-2" />
            ))}
          </div>
        )}

        {!loading && events.length === 0 && (
          <p className="mt-6 max-w-xl text-lg text-ink-soft">
            Rekap kegiatan muncul di sini setelah event pertama selesai dan dokumentasinya diunggah panitia.
          </p>
        )}
      </div>

      {!loading && events.length > 0 && (
        <ul
          className="no-scrollbar -mt-10 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 sm:scroll-px-8 pb-20 sm:px-8 lg:-mt-14 lg:pb-28 lg:mx-auto lg:grid lg:max-w-[82rem] lg:grid-cols-4 lg:gap-6 lg:overflow-visible lg:px-12"
          aria-label="Daftar kegiatan yang sudah selesai"
        >
          {events.map((e) => (
            <li key={e.id} className="w-[78%] shrink-0 snap-start sm:w-[44%] lg:w-auto">
              <button type="button" onClick={() => setOpenId(e.id)} className="group block w-full rounded-2xl text-left">
                <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-paper-2">
                  <Cover e={e} sizes="(min-width: 1024px) 25vw, (min-width: 640px) 44vw, 78vw" />
                </div>
                <h3 className="t-h3 mt-5 text-ink">{e.judul}</h3>
                <p className="mt-1.5 text-[0.95rem] text-ink-soft">
                  {fmtTanggal(e.tanggal, { day: "numeric", month: "long", year: "numeric" })}
                </p>
                <p className="mt-0.5 flex items-start gap-1.5 text-[0.95rem] text-ink-soft">
                  <MapPin className="mt-1 size-3.5 shrink-0" aria-hidden />
                  <span className="line-clamp-1">{e.lokasi}</span>
                </p>
                <span className="mt-3 inline-block text-[0.95rem] font-semibold text-ink underline decoration-[#C9B4BB] underline-offset-[6px] group-hover:decoration-ink">
                  Baca rekap
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}

      <Dialog open={!!active} onOpenChange={(o) => !o && setOpenId(null)}>
        <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-2xl">
          {active && (
            <>
              <DialogHeader>
                <DialogTitle className="t-h3">{active.judul}</DialogTitle>
                <DialogDescription>
                  {fmtTanggal(active.tanggal)} · {active.lokasi}
                </DialogDescription>
              </DialogHeader>
              {coverOf(active) && (
                <div className="relative aspect-[3/2] overflow-hidden rounded-xl bg-paper-2">
                  <Image src={coverOf(active)!} alt={`Dokumentasi ${active.judul}`} fill sizes="(min-width: 640px) 640px, 100vw" className="object-cover" />
                </div>
              )}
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
