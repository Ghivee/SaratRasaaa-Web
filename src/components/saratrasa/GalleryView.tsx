'use client';

import * as React from "react";
import { MapPin } from "lucide-react";
import type { GalleryItem } from "./types";
import { PhotoLightbox } from "./PhotoLightbox";
import { fmtTanggal } from "./format";

function photosOf(item: GalleryItem): string[] {
  const list = [...(item.fotoCover ? [item.fotoCover] : []), ...(item.fotoDok || [])];
  return Array.from(new Set(list.filter(Boolean)));
}

/**
 * Satu kegiatan = satu blok: judul + rekap di kiri, foto di kanan. Foto
 * pertama lebih besar supaya ada hierarki; klik membuka lightbox
 * (navigasi panah, Escape untuk tutup, sudah ditangani PhotoLightbox).
 */
function GalleryBlock({ item }: { item: GalleryItem }) {
  const photos = photosOf(item);
  const [open, setOpen] = React.useState<number | null>(null);

  return (
    <article className="grid gap-6 border-t border-line py-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-12" aria-labelledby={`g-${item.id}`}>
      <div className="lg:sticky lg:top-24 lg:self-start">
        <p className="text-sm text-ink-soft">{fmtTanggal(item.tanggal, { day: "numeric", month: "long", year: "numeric" })}</p>
        <h2 id={`g-${item.id}`} className="mt-1 font-display text-2xl text-ink sm:text-3xl">
          {item.judul}
        </h2>
        <p className="mt-2 flex items-center gap-1.5 text-sm text-ink-soft">
          <MapPin className="size-3.5" aria-hidden />
          {item.linkGmaps ? (
            <a href={item.linkGmaps} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-ink">
              {item.lokasi}
            </a>
          ) : (
            item.lokasi
          )}
        </p>
        {item.recap && <p className="mt-4 whitespace-pre-line leading-relaxed text-ink">{item.recap}</p>}
      </div>

      {photos.length === 0 ? (
        <div className="flex min-h-48 items-center justify-center rounded-xl bg-paper-2 p-6 text-center text-sm text-ink-soft">
          Foto dokumentasi kegiatan ini belum diunggah panitia.
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {photos.map((src, i) => (
            <button
              key={src + i}
              type="button"
              onClick={() => setOpen(i)}
              className={
                "group overflow-hidden rounded-lg bg-paper-2 " +
                (i === 0 ? "col-span-2 row-span-2 sm:col-span-2" : "")
              }
              aria-label={`Buka foto ${i + 1} dari ${photos.length}, ${item.judul}`}
            >
              <img
                src={src}
                alt=""
                loading="lazy"
                width={600}
                height={450}
                className="aspect-[4/3] h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
            </button>
          ))}
        </div>
      )}

      {open !== null && (
        <PhotoLightbox
          photos={photos}
          activeIndex={open}
          onClose={() => setOpen(null)}
          onIndexChange={setOpen}
          altPrefix={`Dokumentasi ${item.judul}`}
        />
      )}
    </article>
  );
}

export function GalleryView({ items = [], loading = false }: { items?: GalleryItem[]; loading?: boolean }) {
  return (
    <section aria-labelledby="galeri-judul" className="mx-auto w-full max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
      <h1 id="galeri-judul" className="font-display text-4xl text-ink sm:text-5xl">
        Galeri kegiatan
      </h1>
      <p className="mt-3 max-w-xl text-ink-soft">Dokumentasi dan rekap dari kegiatan yang sudah selesai.</p>

      <div className="mt-10">
        {loading && (
          <div className="grid gap-6 border-t border-line py-10 lg:grid-cols-[0.8fr_1.2fr]" aria-busy="true" aria-label="Memuat galeri">
            <div className="space-y-3">
              <div className="h-4 w-32 rounded bg-paper-2" />
              <div className="h-8 w-2/3 rounded bg-paper-2" />
            </div>
            <div className="aspect-[16/9] rounded-xl bg-paper-2" />
          </div>
        )}
        {!loading && items.length === 0 && (
          <div className="border-t border-line py-10">
            <p className="text-ink">Belum ada dokumentasi kegiatan.</p>
            <p className="mt-1 text-sm text-ink-soft">Foto akan muncul setelah kegiatan pertama selesai.</p>
          </div>
        )}
        {!loading && items.map((it) => <GalleryBlock key={it.id} item={it} />)}
      </div>
    </section>
  );
}

export default GalleryView;
