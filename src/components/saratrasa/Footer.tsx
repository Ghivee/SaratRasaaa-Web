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
  const link = "inline-flex min-h-10 items-center text-[1rem] text-[#EADBDF] transition-colors hover:text-white";
  return (
    <footer className="bg-ink text-[#EADBDF]">
      <div className="wrap pb-10 pt-20 lg:pt-28">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-6">
            <p className="t-h2 max-w-[13ch] text-balance text-white">Kebaikan, satu aksi pada satu waktu.</p>
            <a
              href="https://instagram.com/saratrasaaa"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-10 inline-flex h-12 items-center rounded-full bg-white px-6 text-[0.975rem] font-semibold text-ink transition-colors hover:bg-[#FBE7EE]"
            >
              Ikuti kabar kegiatan di Instagram
            </a>
          </div>
          <nav aria-label="Navigasi bawah" className="lg:col-span-2 lg:col-start-8">
            <h2 className="font-sans text-[0.875rem] font-medium tracking-normal text-[#B9A3AA]">Halaman</h2>
            <ul className="mt-4 space-y-0.5">
              {NAV.map((n) => (
                <li key={n.view}>
                  <a href={n.view === "beranda" ? "/" : `/${n.view}`} onClick={(e) => go(e, n.view)} className={link}>
                    {n.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="lg:col-span-3">
            <h2 className="font-sans text-[0.875rem] font-medium tracking-normal text-[#B9A3AA]">Hubungi kami</h2>
            <ul className="mt-4 space-y-0.5">
              <li>
                <a href="https://instagram.com/saratrasaaa" target="_blank" rel="noopener noreferrer" className={link}>
                  @saratrasaaa
                </a>
              </li>
              <li>
                <a href="mailto:saratrasaa@gmail.com" className={link + " break-all"}>
                  saratrasaa@gmail.com
                </a>
              </li>
              <li className="pt-2 text-[0.95rem] text-[#B9A3AA]">Banjarnegara, Jawa Tengah</li>
            </ul>
          </div>
        </div>
        <div className="mt-20 flex flex-wrap justify-between gap-x-6 gap-y-2 border-t border-[#3A2A30] pt-6 text-[0.875rem] text-[#B9A3AA]">
          <p>&copy; {new Date().getFullYear()} SaratRasaaa</p>
          <p>Pembayaran diproses lewat QRIS</p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
