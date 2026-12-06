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
    <section id="faq" aria-labelledby="faq-judul" className="bg-paper-2/70">
      <div className="wrap grid gap-10 py-20 lg:grid-cols-12 lg:gap-12 lg:py-28">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-28">
          <h2 id="faq-judul" className="t-h2 max-w-[11ch] text-balance text-ink">
            Sebelum kamu mendaftar
          </h2>
          <p className="mt-5 text-[1.0625rem] text-ink-soft">
            Pertanyaan lain? Kirim DM ke{" "}
            <a href="https://instagram.com/saratrasaaa" target="_blank" rel="noopener noreferrer" className="font-semibold text-ink underline underline-offset-4">
              @saratrasaaa
            </a>
            .
          </p>
          </div>
        </div>
        <Accordion type="single" collapsible className="border-t border-ink lg:col-span-6 lg:col-start-7">
          {FAQS.map((f, i) => (
            <AccordionItem key={i} value={`q${i}`} className="border-b border-[#DCCBBF]">
              <AccordionTrigger className="min-h-16 py-6 text-left font-display text-[1.1875rem] font-medium leading-snug tracking-[-0.015em] text-ink hover:no-underline [&>svg]:size-5 [&>svg]:text-ink">
                {f.q}
              </AccordionTrigger>
              <AccordionContent className="max-w-[40rem] pb-7 pr-8 text-[1.0625rem] leading-relaxed text-ink-soft">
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
