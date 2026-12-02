"use client";

import type { Rsvp, RsvpAttendance } from "@adans/shared";
import { Send } from "lucide-react";
import {
  ATTENDANCE_LABELS,
  useInvitationRsvp,
} from "@/lib/template-helpers";
import { SongketFiligreeDivider } from "../ornaments";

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
      className="border-t border-[#DEC5B8] bg-[#FAF3EE] px-6 py-14"
    >
      <div className="text-center">
        <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#8F4A40]">
          RSVP &amp; Ucapan
        </p>
        <h2 className="mt-2 font-serif text-3xl font-semibold text-[#4A221D]">
          Konfirmasi Kehadiran
        </h2>
        <div className="mt-3">
          <SongketFiligreeDivider />
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label
            htmlFor="kesuma-rsvp-guest-name"
            className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6B3B34]"
          >
            Nama Tamu
          </label>
          <input
            id="kesuma-rsvp-guest-name"
            type="text"
            value={guestName}
            onChange={(e) => setGuestName(e.target.value)}
            placeholder="Masukkan nama lengkap Anda"
            className="mt-1.5 w-full rounded-xl border border-[#DEC5B8] bg-[#FFFBF8] px-3.5 py-2.5 text-sm text-[#4A221D] placeholder:text-[#8E655E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A05A4F]"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="kesuma-rsvp-attendance"
              className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6B3B34]"
            >
              Kehadiran
            </label>
            <select
              id="kesuma-rsvp-attendance"
              value={attendance}
              onChange={(e) => setAttendance(e.target.value as RsvpAttendance)}
              className="mt-1.5 w-full rounded-xl border border-[#DEC5B8] bg-[#FFFBF8] px-3 py-2.5 text-sm text-[#4A221D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A05A4F]"
            >
              <option value="hadir">Hadir</option>
              <option value="tidak_hadir">Berhalangan</option>
              <option value="ragu">Masih Ragu</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="kesuma-rsvp-pax"
              className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6B3B34]"
            >
              Jumlah Tamu
            </label>
            <input
              id="kesuma-rsvp-pax"
              type="number"
              min={0}
              max={20}
              value={attendance === "tidak_hadir" ? 0 : pax}
              disabled={attendance === "tidak_hadir"}
              onChange={(e) => setPax(Number(e.target.value))}
              className="mt-1.5 w-full rounded-xl border border-[#DEC5B8] bg-[#FFFBF8] px-3.5 py-2.5 text-sm text-[#4A221D] tabular-nums disabled:bg-[#F2E5DC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A05A4F]"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="kesuma-rsvp-message"
            className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6B3B34]"
          >
            Ucapan &amp; Doa
          </label>
          <textarea
            id="kesuma-rsvp-message"
            rows={3}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Tulis doa terbaik untuk kedua mempelai"
            className="mt-1.5 w-full rounded-xl border border-[#DEC5B8] bg-[#FFFBF8] px-3.5 py-2.5 text-sm text-[#4A221D] placeholder:text-[#8E655E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A05A4F]"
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
            className="rounded-xl border border-[#D4AF37]/55 bg-[#F2E5DC] px-3 py-2 text-xs font-medium text-[#4A221D]"
          >
            {submittedNote}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-[#D4AF37]/65 bg-[#A05A4F] px-5 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#FAF3EE] transition-colors hover:bg-[#8F4A40] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A05A4F] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF3EE]"
        >
          <Send className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{submitting ? "Mengirim..." : "Kirim Konfirmasi"}</span>
        </button>
      </form>

      <div className="mt-8 space-y-3 border-t border-[#DEC5B8] pt-6">
        {wishes.length === 0 ? (
          <p className="text-center text-xs text-[#6B3B34]">
            Belum ada ucapan. Jadilah yang pertama mengirimkan doa.
          </p>
        ) : (
          wishes.map((wish) => (
            <article
              key={wish.id}
              className="rounded-2xl border border-[#DEC5B8] bg-[#FFFBF8] p-3.5"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-[#4A221D]">
                  {wish.guestName}
                </p>
                <span className="rounded-full border border-[#D4AF37]/50 bg-[#F2E5DC] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#8F4A40] tabular-nums">
                  {ATTENDANCE_LABELS[wish.attendance]}
                  {wish.attendance !== "tidak_hadir" ? ` (${wish.pax})` : ""}
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[#6B3B34]">
                {wish.message}
              </p>
            </article>
          ))
        )}
      </div>
    </section>
  );
}
