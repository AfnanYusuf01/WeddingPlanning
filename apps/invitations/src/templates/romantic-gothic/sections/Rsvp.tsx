"use client";

import type { Rsvp, RsvpAttendance } from "@adans/shared";
import { Send } from "lucide-react";
import {
  ATTENDANCE_LABELS,
  useInvitationRsvp,
} from "@/lib/template-helpers";
import { CrimsonRoseDivider } from "../ornaments";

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
      className="border-t border-[#382832] bg-[#141115] px-6 py-14"
    >
      <div className="text-center">
        <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#D68F86]">
          RSVP &amp; Ucapan
        </p>
        <h2 className="mt-2 font-serif text-3xl font-semibold text-[#F4ECEB]">
          Konfirmasi Kehadiran
        </h2>
        <div className="mt-3">
          <CrimsonRoseDivider />
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label
            htmlFor="gothic-rsvp-guest-name"
            className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#C4B2B0]"
          >
            Nama Tamu
          </label>
          <input
            id="gothic-rsvp-guest-name"
            type="text"
            value={guestName}
            onChange={(e) => setGuestName(e.target.value)}
            placeholder="Masukkan nama lengkap Anda"
            className="mt-1.5 w-full rounded-xl border border-[#523741] bg-[#1D181F] px-3.5 py-2.5 text-sm text-[#F4ECEB] placeholder:text-[#9D8A8C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D68F86]"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="gothic-rsvp-attendance"
              className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#C4B2B0]"
            >
              Kehadiran
            </label>
            <select
              id="gothic-rsvp-attendance"
              value={attendance}
              onChange={(e) => setAttendance(e.target.value as RsvpAttendance)}
              className="mt-1.5 w-full rounded-xl border border-[#523741] bg-[#1D181F] px-3 py-2.5 text-sm text-[#F4ECEB] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D68F86]"
            >
              <option value="hadir" className="bg-[#1D181F] text-[#F4ECEB]">
                Hadir
              </option>
              <option
                value="tidak_hadir"
                className="bg-[#1D181F] text-[#F4ECEB]"
              >
                Berhalangan
              </option>
              <option value="ragu" className="bg-[#1D181F] text-[#F4ECEB]">
                Masih Ragu
              </option>
            </select>
          </div>

          <div>
            <label
              htmlFor="gothic-rsvp-pax"
              className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#C4B2B0]"
            >
              Jumlah Tamu
            </label>
            <input
              id="gothic-rsvp-pax"
              type="number"
              min={0}
              max={20}
              value={attendance === "tidak_hadir" ? 0 : pax}
              disabled={attendance === "tidak_hadir"}
              onChange={(e) => setPax(Number(e.target.value))}
              className="mt-1.5 w-full rounded-xl border border-[#523741] bg-[#1D181F] px-3.5 py-2.5 text-sm text-[#F4ECEB] tabular-nums disabled:bg-[#261C24] disabled:text-[#9D8A8C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D68F86]"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="gothic-rsvp-message"
            className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#C4B2B0]"
          >
            Ucapan &amp; Doa
          </label>
          <textarea
            id="gothic-rsvp-message"
            rows={3}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Tulis doa terbaik untuk kedua mempelai"
            className="mt-1.5 w-full rounded-xl border border-[#523741] bg-[#1D181F] px-3.5 py-2.5 text-sm text-[#F4ECEB] placeholder:text-[#9D8A8C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D68F86]"
          />
        </div>

        {errorMessage ? (
          <p role="alert" className="text-xs font-medium text-[#FCA5A5]">
            {errorMessage}
          </p>
        ) : null}

        {submittedNote ? (
          <p
            role="status"
            className="rounded-xl border border-[#A05A4F]/65 bg-[#261C24] px-3 py-2 text-xs font-medium text-[#F4ECEB]"
          >
            {submittedNote}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-[#D68F86]/55 bg-[#8B2635] px-5 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#F4ECEB] transition-colors hover:bg-[#9E2A3B] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D68F86] focus-visible:ring-offset-2 focus-visible:ring-offset-[#141115]"
        >
          <Send className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{submitting ? "Mengirim..." : "Kirim Konfirmasi"}</span>
        </button>
      </form>

      <div className="mt-8 space-y-3 border-t border-[#382832] pt-6">
        {wishes.length === 0 ? (
          <p className="text-center text-xs text-[#C4B2B0]">
            Belum ada ucapan. Jadilah yang pertama mengirimkan doa.
          </p>
        ) : (
          wishes.map((wish) => (
            <article
              key={wish.id}
              className="rounded-2xl border border-[#523741] bg-[#1D181F] p-3.5"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-[#F4ECEB]">
                  {wish.guestName}
                </p>
                <span className="rounded-full border border-[#A05A4F]/65 bg-[#261C24] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#E6ABA3] tabular-nums">
                  {ATTENDANCE_LABELS[wish.attendance]}
                  {wish.attendance !== "tidak_hadir" ? ` (${wish.pax})` : ""}
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[#C4B2B0]">
                {wish.message}
              </p>
            </article>
          ))
        )}
      </div>
    </section>
  );
}
