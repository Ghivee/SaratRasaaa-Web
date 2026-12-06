/** Format tanggal & uang untuk tampilan publik. */

/** "2026-12-19" -> Date lokal (tanpa geser zona waktu). */
export function parseTanggal(iso: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || "");
  if (!m) return null;
  return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
}

export function fmtTanggal(iso: string, opts: Intl.DateTimeFormatOptions = { weekday: "long", day: "numeric", month: "long", year: "numeric" }) {
  const d = parseTanggal(iso);
  return d ? d.toLocaleDateString("id-ID", opts) : iso;
}

export function fmtTanggalPendek(iso: string) {
  return fmtTanggal(iso, { day: "numeric", month: "short", year: "numeric" });
}

export function bagianTanggal(iso: string) {
  const d = parseTanggal(iso);
  if (!d) return { hari: "", bulan: "", tahun: "" };
  return {
    hari: String(d.getDate()),
    bulan: d.toLocaleDateString("id-ID", { month: "short" }).replace(".", ""),
    tahun: String(d.getFullYear()),
  };
}

export function rupiah(n: number) {
  return n === 0 ? "Gratis" : "Rp" + n.toLocaleString("id-ID");
}

/** Sisa hari menuju tanggal (0 = hari ini, negatif = lewat). */
export function sisaHari(iso: string) {
  const d = parseTanggal(iso);
  if (!d) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((d.getTime() - today.getTime()) / 86_400_000);
}
