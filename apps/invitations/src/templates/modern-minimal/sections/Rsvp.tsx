"use client";

import type { Rsvp, RsvpAttendance } from "@adans/shared";
import { Send } from "lucide-react";
import {
  ATTENDANCE_LABELS,
  useInvitationRsvp,
} from "@/lib/template-helpers";

interface RsvpSectionProps {
  defaultGuestName?: string;
  invitationId?: string;
  initialRsvps?: Rsvp[];
  isPreview?: boolean;
}

export function RsvpSection({
  defaultGuestName,
  invitationId,
  initialRsvps,
  isPreview = false,
}: RsvpSectionProps) {
  const {
    guestName,
    setGuestName,
    attendance,
    setAttendance,
    pax,
    setPax,
    message,
    setMessage,
    submitting,
    errorMessage,
    submittedNote,
    wishes,
    handleSubmit,
  } = useInvitationRsvp({
    defaultGuestName,
    invitationId,
    initialRsvps,
    isPreview,
  });

  return (
    <section
      id="rsvp-section"
      aria-label="Konfirmasi Kehadiran dan Ucapan"
      className="border-t border-zinc-200 bg-white px-6 py-14"
    >
      <div className="text-center">
        <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-zinc-500">
          RSVP &amp; Ucapan
        </p>
        <h2 className="mt-2 font-serif text-3xl font-semibold text-zinc-900">
          Konfirmasi Kehadiran
        </h2>
      </div>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label
            htmlFor="rsvp-guest-name"
            className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-600"
          >
            Nama Tamu
          </label>
          <input
            id="rsvp-guest-name"
            type="text"
            value={guestName}
            onChange={(e) => setGuestName(e.target.value)}
            placeholder="Masukkan nama lengkap Anda"
            className="mt-1.5 w-full border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="rsvp-attendance"
              className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-600"
            >
              Kehadiran
            </label>
            <select
              id="rsvp-attendance"
              value={attendance}
              onChange={(e) => setAttendance(e.target.value as RsvpAttendance)}
              className="mt-1.5 w-full border border-zinc-300 bg-white px-3 py-2.5 text-sm text-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900"
            >
              <option value="hadir">Hadir</option>
              <option value="tidak_hadir">Berhalangan</option>
              <option value="ragu">Masih Ragu</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="rsvp-pax"
              className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-600"
            >
              Jumlah Tamu
            </label>
            <input
              id="rsvp-pax"
              type="number"
              min={0}
              max={20}
              value={attendance === "tidak_hadir" ? 0 : pax}
              disabled={attendance === "tidak_hadir"}
              onChange={(e) => setPax(Number(e.target.value))}
              className="mt-1.5 w-full border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-zinc-900 tabular-nums disabled:bg-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="rsvp-message"
            className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-600"
          >
            Ucapan &amp; Doa
          </label>
          <textarea
            id="rsvp-message"
            rows={3}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Tulis doa terbaik untuk kedua mempelai"
            className="mt-1.5 w-full border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900"
          />
        </div>

        {errorMessage ? (
          <p role="alert" className="text-xs font-medium text-red-700">
            {errorMessage}
          </p>
        ) : null}

        {submittedNote ? (
          <p
            role="status"
            className="border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs font-medium text-zinc-800"
          >
            {submittedNote}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex w-full cursor-pointer items-center justify-center gap-2 border border-zinc-900 bg-zinc-900 px-5 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-white transition-colors hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-2"
        >
          <Send className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{submitting ? "Mengirim..." : "Kirim Konfirmasi"}</span>
        </button>
      </form>

      <div className="mt-8 space-y-3 border-t border-zinc-200 pt-6">
        {wishes.length === 0 ? (
          <p className="text-center text-xs text-zinc-500">
            Belum ada ucapan. Jadilah yang pertama mengirimkan doa.
          </p>
        ) : (
          wishes.map((wish) => (
            <article
              key={wish.id}
              className="border border-zinc-200 bg-zinc-50/70 p-3.5"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-zinc-900">
                  {wish.guestName}
                </p>
                <span className="border border-zinc-300 bg-white px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-zinc-600 tabular-nums">
                  {ATTENDANCE_LABELS[wish.attendance]}
                  {wish.attendance !== "tidak_hadir" ? ` (${wish.pax})` : ""}
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-zinc-600">
                {wish.message}
              </p>
            </article>
          ))
        )}
      </div>
    </section>
  );
}
