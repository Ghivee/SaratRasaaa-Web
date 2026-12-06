'use client';

import type { View } from "./types";

interface FooterProps {
  onNavigate: (view: View) => void;
}

const NAV: { view: View; label: string }[] = [
  { view: "beranda", label: "Beranda" },
  { view: "daftar", label: "Daftar" },
  { view: "cek-status", label: "Cek Status" },
  { view: "galeri", label: "Galeri" },
];

export function Footer({ onNavigate }: FooterProps) {
  const go = (e: React.MouseEvent<HTMLAnchorElement>, v: View) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    onNavigate(v);
  };
  return (
    <footer className="bg-ink text-[#EADBDF]">
      <div className="mx-auto max-w-6xl px-5 pb-8 pt-14 sm:px-8">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <p className="font-display text-3xl leading-tight text-white sm:text-4xl">
              Kebaikan, satu aksi <em className="italic text-[#F48FB1]">pada satu waktu.</em>
            </p>
          </div>
          <nav aria-label="Navigasi bawah">
            <h2 className="font-sans text-sm font-semibold text-white">Halaman</h2>
            <ul className="mt-3 space-y-1">
              {NAV.map((n) => (
                <li key={n.view}>
                  <a
                    href={n.view === "beranda" ? "/" : `/${n.view}`}
                    onClick={(e) => go(e, n.view)}
                    className="inline-flex min-h-10 items-center text-[0.95rem] hover:text-white hover:underline underline-offset-4"
                  >
                    {n.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div>
            <h2 className="font-sans text-sm font-semibold text-white">Hubungi kami</h2>
            <ul className="mt-3 space-y-1">
              <li>
                <a href="https://instagram.com/saratrasaaa" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-10 items-center text-[0.95rem] hover:text-white hover:underline underline-offset-4">
                  Instagram @saratrasaaa
                </a>
              </li>
              <li>
                <a href="mailto:saratrasaa@gmail.com" className="inline-flex min-h-10 items-center break-all text-[0.95rem] hover:text-white hover:underline underline-offset-4">
                  saratrasaa@gmail.com
                </a>
              </li>
            </ul>
          </div>
        </div>
        <div className="mt-12 flex flex-wrap justify-between gap-2 border-t border-[#3A2A30] pt-6 text-sm text-[#BFA9B0]">
          <p>&copy; {new Date().getFullYear()} SaratRasaaa, Banjarnegara</p>
          <p>Pembayaran diproses lewat QRIS</p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
