"use client";

import type { RsvpAttendance } from "@adans/shared";
import { Send } from "lucide-react";
import { useState, type FormEvent } from "react";
import {
  ATTENDANCE_LABELS,
  INITIAL_PREVIEW_WISHES,
  parseRsvpSubmission,
  type PreviewWish,
} from "@/lib/template-helpers";

interface RsvpSectionProps {
  defaultGuestName?: string;
  isPreview?: boolean;
}

export function RsvpSection({
  defaultGuestName,
  isPreview = false,
}: RsvpSectionProps) {
  const [guestName, setGuestName] = useState(defaultGuestName ?? "");
  const [attendance, setAttendance] = useState<RsvpAttendance>("hadir");
  const [pax, setPax] = useState(1);
  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submittedNote, setSubmittedNote] = useState<string | null>(null);
  const [wishes, setWishes] = useState<PreviewWish[]>(INITIAL_PREVIEW_WISHES);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);
    setSubmittedNote(null);

    const result = parseRsvpSubmission({
      guestName,
      attendance,
      pax,
      message,
    });

    if (!result.success) {
      setErrorMessage(result.errorMessage);
      return;
    }

    setWishes((prev) => [result.wish, ...prev]);
    setSubmittedNote(
      isPreview
        ? "Konfirmasi tercatat dalam mode preview."
        : "Terima kasih, konfirmasi kehadiran Anda telah tersimpan."
    );
    setMessage("");
  }

  return (
    <section
      id="rsvp-section"
      aria-label="Konfirmasi Kehadiran dan Ucapan"
      className="border-t border-[#D7E6DC] bg-[#F7FAF8] px-6 py-14"
    >
      <div className="text-center">
        <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#2D5A47]">
          RSVP &amp; Ucapan
        </p>
        <h2 className="mt-2 font-serif text-3xl font-semibold text-[#1B3429]">
          Konfirmasi Kehadiran
        </h2>
      </div>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label
            htmlFor="floral-rsvp-guest-name"
            className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#3F5D4F]"
          >
            Nama Tamu
          </label>
          <input
            id="floral-rsvp-guest-name"
            type="text"
            value={guestName}
            onChange={(e) => setGuestName(e.target.value)}
            placeholder="Masukkan nama lengkap Anda"
            className="mt-1.5 w-full rounded-xl border border-[#C4D9CB] bg-white px-3.5 py-2.5 text-sm text-[#1B3429] placeholder:text-[#718D7E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D5A47]"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="floral-rsvp-attendance"
              className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#3F5D4F]"
            >
              Kehadiran
            </label>
            <select
              id="floral-rsvp-attendance"
              value={attendance}
              onChange={(e) => setAttendance(e.target.value as RsvpAttendance)}
              className="mt-1.5 w-full rounded-xl border border-[#C4D9CB] bg-white px-3 py-2.5 text-sm text-[#1B3429] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D5A47]"
            >
              <option value="hadir">Hadir</option>
              <option value="tidak_hadir">Berhalangan</option>
              <option value="ragu">Masih Ragu</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="floral-rsvp-pax"
              className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#3F5D4F]"
            >
              Jumlah Tamu
            </label>
            <input
              id="floral-rsvp-pax"
              type="number"
              min={0}
              max={20}
              value={attendance === "tidak_hadir" ? 0 : pax}
              disabled={attendance === "tidak_hadir"}
              onChange={(e) => setPax(Number(e.target.value))}
              className="mt-1.5 w-full rounded-xl border border-[#C4D9CB] bg-white px-3.5 py-2.5 text-sm text-[#1B3429] tabular-nums disabled:bg-[#E2EDE6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D5A47]"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="floral-rsvp-message"
            className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#3F5D4F]"
          >
            Ucapan &amp; Doa
          </label>
          <textarea
            id="floral-rsvp-message"
            rows={3}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Tulis doa terbaik untuk kedua mempelai"
            className="mt-1.5 w-full rounded-xl border border-[#C4D9CB] bg-white px-3.5 py-2.5 text-sm text-[#1B3429] placeholder:text-[#718D7E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D5A47]"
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
            className="rounded-xl border border-[#C4D9CB] bg-[#E2EDE6] px-3 py-2 text-xs font-medium text-[#1B3429]"
          >
            {submittedNote}
          </p>
        ) : null}

        <button
          type="submit"
          className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#2D5A47] px-5 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-white transition-colors hover:bg-[#234738] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D5A47] focus-visible:ring-offset-2"
        >
          <Send className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Kirim Konfirmasi</span>
        </button>
      </form>

      <div className="mt-8 space-y-3 border-t border-[#D7E6DC] pt-6">
        {wishes.map((wish) => (
          <article
            key={wish.id}
            className="rounded-2xl border border-[#C4D9CB] bg-white p-3.5"
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold text-[#1B3429]">
                {wish.guestName}
              </p>
              <span className="rounded-full border border-[#C4D9CB] bg-[#E2EDE6] px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-wider text-[#2D5A47] tabular-nums">
                {ATTENDANCE_LABELS[wish.attendance]}
                {wish.attendance !== "tidak_hadir" ? ` (${wish.pax})` : ""}
              </span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-[#3F5D4F]">
              {wish.message}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}
