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
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 lg:py-24">
        <h2 id="testimoni-judul" className="text-sm font-medium text-[#E9C9D4]">
          Kata mereka yang sudah ikut
        </h2>
        <figure className="mt-6 max-w-4xl">
          <blockquote className="text-balance font-display text-2xl font-normal leading-snug text-white sm:text-[2.2rem]">
            &ldquo;{utama.pesan}&rdquo;
          </blockquote>
          <figcaption className="mt-5 text-sm text-[#E9C9D4]">
            <span className="font-semibold text-white">{utama.nama}</span>
            {utama.peran ? `, ${utama.peran}` : ""}
          </figcaption>
        </figure>

        {lain.length > 0 && (
          <ul className="mt-14 grid gap-x-10 gap-y-8 border-t border-[#5A2236] pt-10 sm:grid-cols-2 lg:grid-cols-3">
            {lain.slice(0, 6).map((t) => (
              <li key={t.id}>
                <figure>
                  <blockquote className="text-[0.95rem] leading-relaxed text-[#F3DDE5]">&ldquo;{t.pesan}&rdquo;</blockquote>
                  <figcaption className="mt-3 text-sm text-[#E9C9D4]">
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
