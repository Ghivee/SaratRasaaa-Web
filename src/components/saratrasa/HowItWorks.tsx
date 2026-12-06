'use client';

/**
 * Alur pendaftaran yang sebenarnya terjadi di sistem: isi data + OTP WhatsApp,
 * bayar QRIS (terverifikasi otomatis), tiket QR dipindai panitia di lokasi.
 * Disusun sebagai baris jadwal (nomor besar, judul, penjelasan) di sebelah
 * judul bagian, bukan tiga kartu ikon yang seragam.
 */
const STEPS = [
  {
    title: "Isi data peserta",
    body: "Daftarkan sampai 5 orang sekaligus. Nomor WhatsApp kontak utama diverifikasi dengan kode OTP.",
  },
  {
    title: "Bayar lewat QRIS",
    body: "Pindai dari aplikasi bank atau e-wallet apa pun. Status berubah lunas otomatis begitu pembayaran masuk.",
  },
  {
    title: "Tunjukkan tiket QR",
    body: "Tiket muncul di halaman Cek Status. Panitia memindainya saat kamu datang, tanpa perlu dicetak.",
  },
];

export function HowItWorks() {
  return (
    <section id="alur" aria-labelledby="alur-judul" className="bg-paper-2/70">
      <div className="wrap grid gap-12 py-20 lg:grid-cols-12 lg:gap-12 lg:py-28">
        <div className="lg:col-span-5">
          <h2 id="alur-judul" className="t-h2 text-balance text-ink lg:sticky lg:top-28">
            Dari daftar sampai datang, cukup lewat HP.
          </h2>
        </div>

        <div className="lg:col-span-6 lg:col-start-7">
        <ol>
          {STEPS.map((s, i) => (
            <li
              key={s.title}
              className="grid grid-cols-[3.5rem_1fr] gap-x-5 border-t border-[#DCCBBF] py-8 first:border-t-0 first:pt-0 sm:grid-cols-[5rem_1fr] sm:gap-x-8 sm:py-10"
            >
              <span
                aria-hidden
                className="font-display text-[2.75rem] font-light leading-[0.85] tracking-[-0.05em] text-ink sm:text-[4rem]"
              >
                {i + 1}
              </span>
              <div>
                <h3 className="t-h3 text-ink">{s.title}</h3>
                <p className="mt-3 max-w-[34rem] text-[1.0625rem] leading-relaxed text-ink-soft">{s.body}</p>
              </div>
            </li>
          ))}
        </ol>
        <p className="border-t border-[#DCCBBF] pt-8 text-[0.95rem] text-ink-soft sm:pl-[7rem]">
          Tidak ada transfer manual dan tidak perlu kirim bukti bayar ke admin.
        </p>
        </div>
      </div>
    </section>
  );
}

export default HowItWorks;
