'use client';

/**
 * Alur pendaftaran yang sebenarnya terjadi di sistem: isi data + OTP WhatsApp,
 * bayar QRIS (terverifikasi otomatis), tiket QR dipindai panitia di lokasi.
 * Disusun sebagai satu strip tiket dengan sobekan, bukan tiga kartu ikon.
 */
const STEPS = [
  {
    no: "01",
    title: "Isi data peserta",
    body: "Daftarkan sampai 5 orang sekaligus. Nomor WhatsApp kontak utama diverifikasi dengan kode OTP.",
  },
  {
    no: "02",
    title: "Bayar lewat QRIS",
    body: "Pindai QRIS dari aplikasi bank atau e-wallet apa pun. Status berubah lunas otomatis setelah pembayaran masuk.",
  },
  {
    no: "03",
    title: "Tunjukkan tiket QR",
    body: "Tiket muncul di halaman Cek Status. Panitia memindainya saat kamu datang, tanpa perlu dicetak.",
  },
];

export function HowItWorks() {
  return (
    <section id="alur" aria-labelledby="alur-judul" className="border-y border-line bg-paper-2/60">
      <div className="mx-auto max-w-6xl px-5 py-14 sm:px-8 lg:py-20">
        <div className="max-w-2xl">
          <h2 id="alur-judul" className="font-display text-3xl text-ink sm:text-4xl">
            Dari daftar sampai datang, semua lewat HP.
          </h2>
          <p className="mt-3 text-ink-soft">Tanpa transfer manual dan tanpa kirim bukti bayar ke admin.</p>
        </div>

        <ol className="mt-10 grid overflow-hidden rounded-xl border border-line bg-card md:grid-cols-3">
          {STEPS.map((s, i) => (
            <li
              key={s.no}
              className={
                "relative p-6 sm:p-7 " +
                (i > 0 ? "border-t-2 border-dashed border-line md:border-l-2 md:border-t-0" : "")
              }
            >
              <span className="font-mono text-sm text-primary">{s.no}</span>
              <h3 className="mt-3 font-display text-xl text-ink">{s.title}</h3>
              <p className="mt-2 text-[0.95rem] leading-relaxed text-ink-soft">{s.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export default HowItWorks;
