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

  return (
    <section id="agenda" aria-labelledby="agenda-judul" className="bg-paper">
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 lg:py-24">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 id="agenda-judul" className="font-display text-3xl text-ink sm:text-4xl">
            Agenda kegiatan
          </h2>
          <p className="text-sm text-ink-soft">Pendaftaran dibuka untuk satu kegiatan dalam satu waktu.</p>
        </div>

        <div className="mt-8 border-t-2 border-ink">
          {state.kind === "loading" && rows.length === 0 && (
            <ul aria-busy="true" aria-label="Memuat agenda">
              {[0, 1].map((i) => (
                <li key={i} className="h-24 border-b border-line">
                  <div className="mt-6 h-5 w-1/2 rounded bg-paper-2" />
                </li>
              ))}
            </ul>
          )}

          {state.kind === "error" && rows.length === 0 && (
            <div className="border-b border-line py-8">
              <p className="text-ink">Agenda belum bisa dimuat.</p>
              <p className="mt-1 text-sm text-ink-soft">Periksa koneksi internet kamu, lalu coba lagi.</p>
              <button
                type="button"
                onClick={load}
                className="mt-4 inline-flex h-11 items-center rounded-md border border-ink px-4 text-sm font-semibold text-ink hover:bg-ink hover:text-paper"
              >
                Muat ulang agenda
              </button>
            </div>
          )}

          {state.kind === "ok" && rows.length === 0 && (
            <div className="border-b border-line py-8">
              <p className="text-ink">Belum ada kegiatan yang dijadwalkan.</p>
              <p className="mt-1 text-sm text-ink-soft">
                Jadwal baru diumumkan di{" "}
                <a className="font-semibold text-ink underline underline-offset-4" href="https://instagram.com/saratrasaaa" target="_blank" rel="noopener noreferrer">
                  Instagram @saratrasaaa
                </a>
                .
              </p>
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
                    className="grid grid-cols-[4.5rem_1fr] gap-x-5 gap-y-3 border-b border-line py-6 sm:grid-cols-[6rem_1fr_auto] sm:items-center"
                  >
                    <div className="text-center leading-none">
                      <span className="block font-display text-4xl text-ink sm:text-5xl">{t.hari}</span>
                      <span className="mt-1 block text-sm uppercase text-ink-soft">{t.bulan} {t.tahun}</span>
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-display text-xl text-ink sm:text-2xl">{e.judul}</h3>
                        {e.aktif && (
                          <span className="rounded-full bg-primary px-2.5 py-0.5 text-xs font-semibold text-primary-foreground">
                            Dibuka
                          </span>
                        )}
                      </div>
                      <p className="mt-1.5 flex items-start gap-1.5 text-sm text-ink-soft">
                        <MapPin className="mt-0.5 size-3.5 shrink-0" aria-hidden />
                        <span>{e.lokasi}</span>
                      </p>
                      <p className="mt-1 text-sm text-ink-soft">
                        <span className="font-mono">{rupiah(e.harga)}</span>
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
                          className="inline-flex h-11 items-center rounded-md bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-[#B81850] disabled:bg-paper-2 disabled:text-ink-soft"
                        >
                          {(e.sisa ?? 0) > 0 ? "Daftar sekarang" : "Kuota penuh"}
                        </button>
                      ) : (
                        <span className="text-sm text-ink-soft">Pendaftaran belum dibuka</span>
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
