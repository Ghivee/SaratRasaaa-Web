'use client';

import Image from "next/image";

/**
 * Profil komunitas: tata letak editorial dua kolom (foto tinggi + cerita),
 * nilai komunitas sebagai daftar bernomor biasa, bukan kartu ikon seragam.
 */
const NILAI = [
  {
    title: "Hangat, bukan formal",
    body: "Relawan datang sebagai diri sendiri. Tidak ada birokrasi rumit, hanya niat baik yang sama.",
  },
  {
    title: "Aksi nyata, bukan wacana",
    body: "Setiap kegiatan punya hasil yang bisa dilihat: bantuan tersalurkan, anak-anak belajar, lingkungan lebih bersih.",
  },
  {
    title: "Terbuka untuk siapa saja",
    body: "Tidak perlu pengalaman atau syarat khusus. Cukup datang, ikut bergerak, dan pulang membawa teman baru.",
  },
];

export function ProfilSection() {
  return (
    <section id="tentang" aria-labelledby="tentang-judul" className="border-t border-line">
      <div className="wrap py-20 lg:py-28">
        <h2 id="tentang-judul" className="t-h2 max-w-[18ch] text-balance text-ink">
          Berawal dari ajakan sederhana ke teman-teman terdekat.
        </h2>

        <div className="mt-12 grid gap-12 lg:mt-16 lg:grid-cols-12 lg:gap-12">
          <figure className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-paper-2 lg:col-span-5">
            <Image
              src="/hero3.jpg"
              alt="Relawan SaratRasaaa berfoto bersama siswa-siswi berseragam pramuka di aula sekolah"
              fill
              sizes="(min-width: 1024px) 40vw, 100vw"
              className="object-cover"
            />
          </figure>

          <div className="lg:col-span-6 lg:col-start-7">
            <div className="space-y-6 text-[1.125rem] leading-[1.7] text-ink-soft">
              <p>
                <span className="text-ink">SaratRasaaa dimulai oleh sekumpulan pemuda-pemudi Banjarnegara</span> yang
                percaya kepedulian kecil bisa berdampak besar kalau dilakukan bersama. Awalnya hanya bermodal niat baik
                untuk turun langsung membantu panti asuhan dan mengajar di sekolah-sekolah setempat.
              </p>
              <p>
                Sekarang kami menyelenggarakan kunjungan sosial, program edukasi, dan aksi kepedulian lingkungan, supaya
                setiap orang bisa menemukan cara berbaginya sendiri.
              </p>
            </div>

            <h3 className="mt-14 text-[0.9375rem] font-medium text-ink-soft">Yang kami pegang</h3>
            <dl className="mt-4 border-t border-ink">
              {NILAI.map((n) => (
                <div key={n.title} className="grid gap-x-8 gap-y-2 border-b border-line py-6 sm:grid-cols-[13rem_1fr]">
                  <dt className="font-display text-[1.25rem] font-medium leading-snug tracking-[-0.02em] text-ink">{n.title}</dt>
                  <dd className="text-[1rem] leading-relaxed text-ink-soft">{n.body}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}

export default ProfilSection;
