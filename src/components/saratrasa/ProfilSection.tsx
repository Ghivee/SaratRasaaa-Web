'use client';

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
    <section id="tentang" aria-labelledby="tentang-judul">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-16 sm:px-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16 lg:py-24">
        <figure className="relative">
          <img
            src="/hero3.jpg"
            alt="Relawan SaratRasaaa berfoto bersama siswa-siswi berseragam pramuka di aula sekolah"
            width={1600}
            height={1200}
            loading="lazy"
            className="aspect-[4/5] w-full rounded-xl object-cover lg:sticky lg:top-24"
          />
        </figure>

        <div className="lg:pt-6">
          <h2 id="tentang-judul" className="text-balance font-display text-3xl leading-tight text-ink sm:text-[2.6rem]">
            Berawal dari ajakan sederhana ke teman-teman terdekat.
          </h2>
          <div className="mt-6 space-y-5 text-[1.05rem] leading-relaxed text-ink-soft">
            <p>
              SaratRasaaa dimulai oleh sekumpulan pemuda-pemudi Banjarnegara yang percaya kepedulian kecil bisa
              berdampak besar kalau dilakukan bersama. Awalnya hanya bermodal niat baik untuk turun langsung membantu
              panti asuhan dan mengajar di sekolah-sekolah setempat.
            </p>
            <p>
              Sekarang kami menyelenggarakan kunjungan sosial, program edukasi, dan aksi kepedulian lingkungan, supaya
              setiap orang bisa menemukan cara berbaginya sendiri.
            </p>
          </div>

          <ol className="mt-10 divide-y divide-line border-y border-line">
            {NILAI.map((n, i) => (
              <li key={n.title} className="grid grid-cols-[2.5rem_1fr] gap-x-4 py-5">
                <span className="font-display text-2xl italic text-primary">{i + 1}</span>
                <div>
                  <h3 className="font-sans text-base font-semibold text-ink">{n.title}</h3>
                  <p className="mt-1 text-[0.95rem] leading-relaxed text-ink-soft">{n.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

export default ProfilSection;
