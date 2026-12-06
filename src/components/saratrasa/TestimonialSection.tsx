'use client';

import type { Testimoni } from "./types";

/**
 * Testimoni diambil dari database (diisi admin dari relawan yang benar-benar
 * ikut). Kalau kosong, bagian ini tidak tampil sama sekali (R-18).
 * Satu kutipan utama besar + sisanya sebagai kolom kecil, supaya ada hierarki.
 */
export function TestimonialSection({ testimonis = [] }: { testimonis?: Testimoni[] }) {
  if (!testimonis || testimonis.length === 0) return null;
  const [utama, ...lain] = testimonis;

  return (
    <section aria-labelledby="testimoni-judul" className="bg-wine text-[#F9EEF2]">
      <div className="wrap py-20 lg:py-32">
        <h2 id="testimoni-judul" className="text-[0.9375rem] font-medium text-[#E2BFCC]">
          Kata mereka yang sudah ikut
        </h2>
        <figure className="mt-8 grid gap-8 lg:grid-cols-12">
          <span aria-hidden className="hidden font-display text-[9rem] leading-[0.7] text-[#F48FB1] lg:col-span-1 lg:block">
            &ldquo;
          </span>
          <div className="lg:col-span-10">
            <blockquote className="text-balance font-display text-[clamp(1.75rem,1.1rem+2.6vw,3.5rem)] font-normal leading-[1.12] tracking-[-0.03em] text-white">
              <span className="lg:hidden">&ldquo;</span>
              {utama.pesan}
              <span>&rdquo;</span>
            </blockquote>
            <figcaption className="mt-8 flex flex-wrap items-baseline gap-x-2 text-[0.95rem] text-[#E2BFCC]">
              <span className="font-semibold text-white">{utama.nama}</span>
              {utama.peran && <span>{utama.peran}</span>}
            </figcaption>
          </div>
        </figure>

        {lain.length > 0 && (
          <ul className="mt-16 grid gap-x-12 gap-y-10 border-t border-[#5A2236] pt-12 sm:grid-cols-2 lg:grid-cols-3">
            {lain.slice(0, 6).map((t) => (
              <li key={t.id}>
                <figure>
                  <blockquote className="text-[1.0625rem] leading-relaxed text-[#F3DDE5]">&ldquo;{t.pesan}&rdquo;</blockquote>
                  <figcaption className="mt-4 text-[0.9rem] text-[#E2BFCC]">
                    <span className="font-semibold text-white">{t.nama}</span>
                    {t.peran ? `, ${t.peran}` : ""}
                  </figcaption>
                </figure>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

export default TestimonialSection;
