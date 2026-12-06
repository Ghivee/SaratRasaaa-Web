import type { Metadata, Viewport } from "next";
import { Funnel_Display, Funnel_Sans } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
// Sonner Toaster, mounts the render target for `import { toast } from "sonner"`
// used across saratrasa components (AdminPanel, CekStatus, DaftarWizard,
// TicketCard, ImageDropZone, PhotoLightbox). Without this, those toast calls
// are silently dropped. Safe to mount alongside the shadcn Toaster above.
import { Toaster as SonnerToaster } from "@/components/ui/sonner";
// PWA service-worker registration, production-only, side-effect-only leaf.
// Mounted at the bottom of <body> so it never blocks first paint.
import { ServiceWorkerRegister } from "@/components/saratrasa/ServiceWorkerRegister";

// Funnel Display (judul) + Funnel Sans (teks): satu keluarga yang dirancang
// berpasangan, geometris tapi tidak dingin. Dipilih supaya judul besar terasa
// modern dan rapi tanpa gaya serif-miring yang sudah klise.
const display = Funnel_Display({
  variable: "--font-display-face",
  subsets: ["latin"],
  display: "swap",
});

const sans = Funnel_Sans({
  variable: "--font-sans-face",
  subsets: ["latin"],
  display: "swap",
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://saratrasa.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "SaratRasaaa · Kegiatan relawan anak muda Banjarnegara",
  description:
    "Ikut kegiatan sosial bersama SaratRasaaa: kunjungan panti asuhan, edukasi ke sekolah, dan aksi lingkungan. Daftar online, bayar QRIS, tiket QR langsung di HP.",
  keywords: ["SaratRasaaa", "relawan", "volunteer", "Banjarnegara", "kegiatan sosial", "komunitas"],
  authors: [{ name: "SaratRasaaa" }],
  manifest: "/manifest.json",
  appleWebApp: { capable: true, title: "SaratRasaaa", statusBarStyle: "default" },
  icons: {
    icon: [{ url: "/saratrasa.png", type: "image/png" }],
    apple: [{ url: "/saratrasa.png", type: "image/png" }],
  },
  openGraph: {
    title: "SaratRasaaa · Kegiatan relawan anak muda Banjarnegara",
    description: "Daftar kegiatan relawan SaratRasaaa. Bayar QRIS, tiket QR langsung di HP.",
    url: SITE_URL,
    siteName: "SaratRasaaa",
    images: [{ url: "/hero.jpeg", alt: "Relawan SaratRasaaa berfoto bersama" }],
    locale: "id_ID",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "SaratRasaaa · Kegiatan relawan anak muda Banjarnegara",
    description: "Daftar kegiatan relawan SaratRasaaa. Bayar QRIS, tiket QR langsung di HP.",
    images: ["/hero.jpeg"],
  },
};

/**
 * Viewport export, Next.js 16 prefers a separate `viewport` export over
 * stuffing `theme-color` into the metadata. `themeColor` here controls the
 * <meta name="theme-color"> tag injected into <head>, which colours the
 * browser chrome on mobile (and the Android PWA status bar).
 */
export const viewport: Viewport = {
  themeColor: "#FBF6F0",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body
        className={`${display.variable} ${sans.variable} antialiased bg-background text-foreground`}
      >
        {children}
        <Toaster />
        <SonnerToaster position="top-center" richColors closeButton visibleToasts={1} duration={3000} />
        <ServiceWorkerRegister />
      </body>
    </html>
  );
}
