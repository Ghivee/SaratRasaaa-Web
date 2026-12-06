'use client';

import * as React from "react";
import { MapPin } from "lucide-react";
import type { ActiveEventSummary } from "./types";
import { bagianTanggal, rupiah, sisaHari } from "./format";

interface UpcomingEvent {
  id: string;
  judul: string;
  deskripsi: string;
  tanggal: string;
  lokasi: string;
  harga: number;
  kuotaMax: number;
}

type State =
  | { kind: "loading" }
  | { kind: "error" }
  | { kind: "ok"; events: UpcomingEvent[] };

/**
 * Agenda: event aktif + event yang sudah dijadwalkan, sebagai daftar baris
 * bergaya jadwal cetak (tanggal besar di kiri). Menggantikan bagian Timeline
 * dan Upcoming lama yang menampilkan data yang sama dua kali.
 */
export function AgendaSection({
  activeEvent,
  onDaftar,
}: {
  activeEvent: ActiveEventSummary | null;
  onDaftar: () => void;
}) {
  const [state, setState] = React.useState<State>({ kind: "loading" });

  const load = React.useCallback(async () => {
    setState({ kind: "loading" });
    try {
      const res = await fetch("/api/event/upcoming", { cache: "no-store" });
      if (!res.ok) throw new Error(String(res.status));
      const data = await res.json();
      setState({ kind: "ok", events: Array.isArray(data.events) ? data.events : [] });
    } catch {
      setState({ kind: "error" });
    }
  }, []);

  React.useEffect(() => {
    load();
  }, [load]);

  const rows: (UpcomingEvent & { aktif?: boolean; sisa?: number })[] = [];
  if (activeEvent) rows.push({ ...activeEvent, aktif: true, sisa: activeEvent.sisaKuota });
  if (state.kind === "ok") rows.push(...state.events.filter((e) => e.id !== activeEvent?.id));

  // Tanpa agenda sama sekali, bagian ini tidak ditampilkan: kartu di hero
  // sudah memberi tahu bahwa pendaftaran belum dibuka (C-3).
  if (state.kind === "ok" && rows.length === 0) return null;

  return (
    <section id="agenda" aria-labelledby="agenda-judul" className="bg-paper">
      <div className="wrap py-20 lg:py-28">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
          <h2 id="agenda-judul" className="t-h2 text-ink">
            Agenda kegiatan
          </h2>
          <p className="max-w-xs text-[0.95rem] text-ink-soft">Pendaftaran dibuka untuk satu kegiatan dalam satu waktu.</p>
        </div>

        <div className="mt-10 border-t border-ink">
          {state.kind === "loading" && rows.length === 0 && (
            <ul aria-busy="true" aria-label="Memuat agenda">
              {[0, 1].map((i) => (
                <li key={i} className="h-28 border-b border-line">
                  <div className="mt-8 h-6 w-1/2 rounded bg-paper-2" />
                </li>
              ))}
            </ul>
          )}

          {state.kind === "error" && rows.length === 0 && (
            <div className="border-b border-line py-10">
              <p className="text-lg text-ink">Agenda belum bisa dimuat.</p>
              <p className="mt-1 text-ink-soft">Periksa koneksi internet kamu, lalu coba lagi.</p>
              <button
                type="button"
                onClick={load}
                className="mt-5 inline-flex h-11 items-center rounded-full border border-ink px-5 text-sm font-semibold text-ink hover:bg-ink hover:text-paper"
              >
                Muat ulang agenda
              </button>
            </div>
          )}

          {rows.length > 0 && (
            <ul>
              {rows.map((e) => {
                const t = bagianTanggal(e.tanggal);
                const h = sisaHari(e.tanggal);
                return (
                  <li
                    key={e.id}
                    className="grid grid-cols-[4.5rem_1fr] gap-x-5 gap-y-5 border-b border-line py-8 sm:grid-cols-[7rem_1fr_auto] sm:items-center sm:gap-x-10"
                  >
                    <div className="leading-none">
                      <span className="block font-display text-[3rem] font-light tracking-[-0.05em] text-ink sm:text-[4.25rem]">{t.hari}</span>
                      <span className="mt-2 block text-[0.8125rem] text-ink-soft">{t.bulan} {t.tahun}</span>
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                        <h3 className="t-h3 text-ink">{e.judul}</h3>
                        {e.aktif && (
                          <span className="rounded-full bg-pink-soft px-2.5 py-0.5 text-xs font-semibold text-[#8E1240]">
                            Dibuka
                          </span>
                        )}
                      </div>
                      <p className="mt-2 flex items-start gap-1.5 text-[0.95rem] text-ink-soft">
                        <MapPin className="mt-1 size-3.5 shrink-0" aria-hidden />
                        <span>{e.lokasi}</span>
                      </p>
                      <p className="mt-1 text-[0.95rem] text-ink-soft">
                        <span className="tabular-nums">{rupiah(e.harga)}</span>
                        {" · "}
                        {e.aktif ? `sisa ${e.sisa} tempat` : `kuota ${e.kuotaMax} orang`}
                        {h !== null && h >= 0 && ` · ${h === 0 ? "hari ini" : `${h} hari lagi`}`}
                      </p>
                    </div>
                    <div className="col-start-2 sm:col-start-auto">
                      {e.aktif ? (
                        <button
                          type="button"
                          onClick={onDaftar}
                          disabled={(e.sisa ?? 0) <= 0}
                          className="inline-flex h-12 items-center rounded-full bg-primary px-6 text-[0.95rem] font-semibold text-primary-foreground hover:bg-[#B81850] disabled:bg-paper-2 disabled:text-ink-soft"
                        >
                          {(e.sisa ?? 0) > 0 ? "Daftar sekarang" : "Kuota penuh"}
                        </button>
                      ) : (
                        <span className="text-[0.95rem] text-ink-soft">Pendaftaran belum dibuka</span>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}

export default AgendaSection;
