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
      className="border-t border-[#D8BB83]/40 bg-[#FAFEFF] px-6 py-14"
    >
      <div className="text-center">
        <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#82622B]">
          RSVP &amp; Ucapan
        </p>
        <h2 className="mt-2 font-serif text-3xl font-semibold text-[#1E2A2F]">
          Konfirmasi Kehadiran
        </h2>
      </div>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label
            htmlFor="ljava-rsvp-guest-name"
            className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5C6F75]"
          >
            Nama Tamu
          </label>
          <input
            id="ljava-rsvp-guest-name"
            type="text"
            value={guestName}
            onChange={(e) => setGuestName(e.target.value)}
            placeholder="Masukkan nama lengkap Anda"
            className="mt-1.5 w-full rounded-xl border border-[#D8BB83]/75 bg-white px-3.5 py-2.5 text-sm text-[#1E2A2F] placeholder:text-[#7D8F95] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E2A2F]"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="ljava-rsvp-attendance"
              className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5C6F75]"
            >
              Kehadiran
            </label>
            <select
              id="ljava-rsvp-attendance"
              value={attendance}
              onChange={(e) => setAttendance(e.target.value as RsvpAttendance)}
              className="mt-1.5 w-full rounded-xl border border-[#D8BB83]/75 bg-white px-3 py-2.5 text-sm text-[#1E2A2F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E2A2F]"
            >
              <option value="hadir">Hadir</option>
              <option value="tidak_hadir">Berhalangan</option>
              <option value="ragu">Masih Ragu</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="ljava-rsvp-pax"
              className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5C6F75]"
            >
              Jumlah Tamu
            </label>
            <input
              id="ljava-rsvp-pax"
              type="number"
              min={0}
              max={20}
              value={attendance === "tidak_hadir" ? 0 : pax}
              disabled={attendance === "tidak_hadir"}
              onChange={(e) => setPax(Number(e.target.value))}
              className="mt-1.5 w-full rounded-xl border border-[#D8BB83]/75 bg-white px-3.5 py-2.5 text-sm text-[#1E2A2F] tabular-nums disabled:bg-[#F0F6F7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E2A2F]"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="ljava-rsvp-message"
            className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5C6F75]"
          >
            Ucapan &amp; Doa
          </label>
          <textarea
            id="ljava-rsvp-message"
            rows={3}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Tulis doa terbaik untuk kedua mempelai"
            className="mt-1.5 w-full rounded-xl border border-[#D8BB83]/75 bg-white px-3.5 py-2.5 text-sm text-[#1E2A2F] placeholder:text-[#7D8F95] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E2A2F]"
          />
        </div>

        {errorMessage ? (
          <p role="alert" className="text-xs font-medium text-[#B91C1C]">
            {errorMessage}
          </p>
        ) : null}

        {submittedNote ? (
          <p
            role="status"
            className="rounded-xl border border-[#D8BB83] bg-[#F0F6F7] px-3 py-2 text-xs font-medium text-[#1E2A2F]"
          >
            {submittedNote}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-[#D8BB83] bg-[#1E2A2F] px-5 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#FAFEFF] transition-colors hover:bg-[#2E3F46] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E2A2F] focus-visible:ring-offset-2"
        >
          <Send className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{submitting ? "Mengirim..." : "Kirim Konfirmasi"}</span>
        </button>
      </form>

      <div className="mt-8 space-y-3 border-t border-[#D8BB83]/40 pt-6">
        {wishes.length === 0 ? (
          <p className="text-center text-xs text-[#5C6F75]">
            Belum ada ucapan. Jadilah yang pertama mengirimkan doa.
          </p>
        ) : (
          wishes.map((wish) => (
            <article
              key={wish.id}
              className="rounded-2xl border border-[#D8BB83]/60 bg-[#F0F6F7]/70 p-3.5"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-[#1E2A2F]">
                  {wish.guestName}
                </p>
                <span className="rounded-full border border-[#D8BB83]/70 bg-[#FAFEFF] px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-wider text-[#82622B] tabular-nums">
                  {ATTENDANCE_LABELS[wish.attendance]}
                  {wish.attendance !== "tidak_hadir" ? ` (${wish.pax})` : ""}
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[#5C6F75]">
                {wish.message}
              </p>
            </article>
          ))
        )}
      </div>
    </section>
  );
}
