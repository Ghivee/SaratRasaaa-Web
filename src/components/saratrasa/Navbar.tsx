'use client';

import * as React from "react";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ActiveEventSummary, View } from "./types";

interface NavbarProps {
  view: View;
  onViewChange: (v: View) => void;
  activeEvent: ActiveEventSummary | null;
}

const LINKS: { view: View; label: string }[] = [
  { view: "beranda", label: "Beranda" },
  { view: "daftar", label: "Daftar" },
  { view: "cek-status", label: "Cek Status" },
  { view: "galeri", label: "Galeri" },
];

function hrefFor(v: View) {
  return v === "beranda" ? "/" : `/${v}`;
}

/**
 * Navigasi utama. Tiap item adalah <a href> asli (bisa dibuka di tab baru),
 * klik biasa ditangani sebagai pergantian tampilan tanpa muat ulang.
 * Penanda halaman aktif memakai garis bawah + tebal, bukan warna saja.
 */
export function Navbar({ view, onViewChange, activeEvent }: NavbarProps) {
  const [open, setOpen] = React.useState(false);
  const [scrolled, setScrolled] = React.useState(false);
  const toggleRef = React.useRef<HTMLButtonElement>(null);

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  const go = (e: React.MouseEvent<HTMLAnchorElement>, v: View) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    setOpen(false);
    onViewChange(v);
  };

  const canRegister = !!activeEvent && activeEvent.sisaKuota > 0;

  return (
    <header
      className={cn(
        "sticky top-0 z-40 w-full transition-[background-color,border-color] duration-300",
        scrolled || open
          ? "border-b border-line bg-paper/95 supports-[backdrop-filter]:bg-paper/80 supports-[backdrop-filter]:backdrop-blur-md"
          : "border-b border-transparent bg-paper",
      )}
    >
      <nav aria-label="Utama" className="wrap flex h-[4.5rem] items-center justify-between gap-4">
        <a
          href="/"
          onClick={(e) => go(e, "beranda")}
          className="group flex items-center gap-2.5 rounded-md"
          aria-label="SaratRasaaa, ke beranda"
        >
          <img src="/saratrasa.png" alt="" width={32} height={32} className="size-8 rounded-full" />
          <span className="font-display text-[1.375rem] font-semibold leading-none tracking-[-0.03em] text-ink">
            SaratRasaaa
          </span>
        </a>

        <ul className="hidden items-center gap-1 md:flex">
          {LINKS.map((l) => {
            const active = view === l.view;
            return (
              <li key={l.view}>
                <a
                  href={hrefFor(l.view)}
                  onClick={(e) => go(e, l.view)}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative inline-flex h-10 items-center rounded-full px-4 text-[0.9375rem] transition-colors",
                    active ? "bg-paper-2 font-medium text-ink" : "text-ink-soft hover:text-ink",
                  )}
                >
                  {l.label}
                </a>
              </li>
            );
          })}
        </ul>

        <div className="flex items-center gap-2">
          <a
            href="/daftar"
            onClick={(e) => go(e, "daftar")}
            aria-disabled={!canRegister}
            className={cn(
              "hidden h-11 items-center rounded-full px-5 text-[0.9375rem] font-semibold transition-colors sm:inline-flex",
              canRegister
                ? "bg-primary text-primary-foreground hover:bg-[#B81850] active:bg-[#9F1546]"
                : "border border-line text-ink-soft",
            )}
          >
            {canRegister ? "Daftar relawan" : "Pendaftaran tutup"}
          </a>
          <button
            ref={toggleRef}
            type="button"
            className="inline-flex size-11 items-center justify-center rounded-full text-ink hover:bg-paper-2 md:hidden"
            aria-expanded={open}
            aria-controls="menu-mobile"
            aria-label={open ? "Tutup menu" : "Buka menu"}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
          </button>
        </div>
      </nav>

      {open && (
        <div id="menu-mobile" className="fixed inset-x-0 top-[4.5rem] bottom-0 z-40 bg-paper md:hidden">
          <ul className="flex flex-col px-5 pt-4">
            {LINKS.map((l) => {
              const active = view === l.view;
              return (
                <li key={l.view} className="border-b border-line">
                  <a
                    href={hrefFor(l.view)}
                    onClick={(e) => go(e, l.view)}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex min-h-16 items-center justify-between font-display text-[2rem] font-medium tracking-[-0.035em]",
                      active ? "text-ink" : "text-ink-soft",
                    )}
                  >
                    {l.label}
                    {active && <span className="text-xs font-sans font-semibold text-primary">Sedang dibuka</span>}
                  </a>
                </li>
              );
            })}
          </ul>
          <div className="px-5 pt-6">
            <a
              href="/daftar"
              onClick={(e) => go(e, "daftar")}
              className={cn(
                "flex h-13 w-full items-center justify-center rounded-full text-base font-semibold",
                canRegister ? "bg-primary text-primary-foreground" : "border border-line text-ink-soft",
              )}
            >
              {canRegister ? `Daftar ${activeEvent?.judul ?? ""}` : "Pendaftaran sedang tutup"}
            </a>
            <a
              href="https://instagram.com/saratrasaaa"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 flex h-12 items-center justify-center rounded-md text-sm text-ink-soft hover:text-ink"
            >
              Kabar terbaru di Instagram @saratrasaaa
            </a>
          </div>
        </div>
      )}
    </header>
  );
}

export default Navbar;
