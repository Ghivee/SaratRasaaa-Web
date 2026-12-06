'use client';

import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/components/ui/accordion";

/** Pertanyaan yang benar-benar muncul dari alur daftar & bayar SaratRasaaa. */
const FAQS = [
  {
    q: "Apakah harus bayar untuk ikut kegiatan?",
    a: "Sebagian besar kegiatan punya biaya kontribusi per orang untuk transport, konsumsi, dan alat. Kalau kamu benar-benar terkendala biaya, kirim DM ke Instagram @saratrasaaa sebelum mendaftar.",
  },
  {
    q: "Kenapa nominal QRIS-nya tidak bulat?",
    a: "Ada beberapa digit tambahan di akhir nominal. Angka itu membuat setiap pembayaran unik sehingga sistem bisa langsung mengenali pembayaranmu tanpa dicek manual. Bayar sesuai nominal yang tertera di QRIS.",
  },
  {
    q: "Berapa lama sampai pembayaran terverifikasi?",
    a: "Biasanya beberapa detik sampai beberapa menit setelah pembayaran berhasil di aplikasimu. Halaman pembayaran akan berubah sendiri. Kalau lebih dari 30 menit belum berubah, buka Cek Status atau hubungi kami lewat Instagram dengan menyertakan kode referensi SRT-.",
  },
  {
    q: "Bagaimana kalau QRIS kedaluwarsa sebelum saya bayar?",
    a: "Pendaftaran yang belum dibayar sampai QRIS kedaluwarsa otomatis dibatalkan dan kuotanya dikembalikan. Kamu bisa mendaftar ulang selama kuota masih ada.",
  },
  {
    q: "Apa yang dibawa saat hari kegiatan?",
    a: "Tiket QR di HP. Panitia memindai tiket saat kamu datang. Tiket bisa dibuka kapan saja lewat menu Cek Status dengan kode referensi atau nomor WhatsApp yang didaftarkan.",
  },
  {
    q: "Apakah pembayaran bisa dikembalikan?",
    a: "Pembayaran yang sudah masuk tidak bisa dikembalikan. Kalau berhalangan hadir, kabari panitia lewat Instagram supaya tempatmu bisa dipertimbangkan untuk orang lain.",
  },
];

export function FAQ() {
  return (
    <section id="faq" aria-labelledby="faq-judul" className="border-t border-line">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-16 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16 lg:py-24">
        <div>
          <h2 id="faq-judul" className="font-display text-3xl text-ink sm:text-4xl lg:sticky lg:top-24">
            Sebelum kamu mendaftar
          </h2>
          <p className="mt-3 text-ink-soft lg:sticky lg:top-40">
            Pertanyaan lain? Kirim DM ke{" "}
            <a href="https://instagram.com/saratrasaaa" target="_blank" rel="noopener noreferrer" className="font-semibold text-ink underline underline-offset-4">
              @saratrasaaa
            </a>
            .
          </p>
        </div>
        <Accordion type="single" collapsible className="border-t border-line">
          {FAQS.map((f, i) => (
            <AccordionItem key={i} value={`q${i}`} className="border-b border-line">
              <AccordionTrigger className="min-h-14 py-5 text-left font-sans text-base font-semibold text-ink hover:no-underline [&>svg]:text-ink-soft">
                {f.q}
              </AccordionTrigger>
              <AccordionContent className="pb-6 pr-8 text-[0.95rem] leading-relaxed text-ink-soft">
                {f.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}

export default FAQ;
