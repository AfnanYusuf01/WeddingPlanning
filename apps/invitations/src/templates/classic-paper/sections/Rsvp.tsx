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
      className="border-t border-[#D8C7AE] bg-[#FAF5EC] px-6 py-14"
    >
      <div className="text-center">
        <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#8B5A2B]">
          RSVP &amp; Ucapan
        </p>
        <h2 className="mt-2 font-serif text-3xl font-semibold text-[#4A3728]">
          Konfirmasi Kehadiran
        </h2>
      </div>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label
            htmlFor="classic-rsvp-guest-name"
            className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#624B38]"
          >
            Nama Tamu
          </label>
          <input
            id="classic-rsvp-guest-name"
            type="text"
            value={guestName}
            onChange={(e) => setGuestName(e.target.value)}
            placeholder="Masukkan nama lengkap Anda"
            className="mt-1.5 w-full border border-[#C9B292] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#4A3728] placeholder:text-[#8E7763] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B5A2B]"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="classic-rsvp-attendance"
              className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#624B38]"
            >
              Kehadiran
            </label>
            <select
              id="classic-rsvp-attendance"
              value={attendance}
              onChange={(e) => setAttendance(e.target.value as RsvpAttendance)}
              className="mt-1.5 w-full border border-[#C9B292] bg-[#FFFDF9] px-3 py-2.5 text-sm text-[#4A3728] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B5A2B]"
            >
              <option value="hadir">Hadir</option>
              <option value="tidak_hadir">Berhalangan</option>
              <option value="ragu">Masih Ragu</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="classic-rsvp-pax"
              className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#624B38]"
            >
              Jumlah Tamu
            </label>
            <input
              id="classic-rsvp-pax"
              type="number"
              min={0}
              max={20}
              value={attendance === "tidak_hadir" ? 0 : pax}
              disabled={attendance === "tidak_hadir"}
              onChange={(e) => setPax(Number(e.target.value))}
              className="mt-1.5 w-full border border-[#C9B292] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#4A3728] tabular-nums disabled:bg-[#F4ECE0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B5A2B]"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="classic-rsvp-message"
            className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#624B38]"
          >
            Ucapan &amp; Doa
          </label>
          <textarea
            id="classic-rsvp-message"
            rows={3}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Tulis doa terbaik untuk kedua mempelai"
            className="mt-1.5 w-full border border-[#C9B292] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#4A3728] placeholder:text-[#8E7763] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B5A2B]"
          />
        </div>

        {errorMessage ? (
          <p role="alert" className="text-xs font-medium text-[#991B1B]">
            {errorMessage}
          </p>
        ) : null}

        {submittedNote ? (
          <p
            role="status"
            className="border border-[#C9B292] bg-[#F4ECE0] px-3 py-2 text-xs font-medium text-[#4A3728]"
          >
            {submittedNote}
          </p>
        ) : null}

        <button
          type="submit"
          className="inline-flex w-full cursor-pointer items-center justify-center gap-2 border border-[#4A3728] bg-[#4A3728] px-5 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#FAF5EC] transition-colors hover:bg-[#3A2B1F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B5A2B] focus-visible:ring-offset-2"
        >
          <Send className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Kirim Konfirmasi</span>
        </button>
      </form>

      <div className="mt-8 space-y-3 border-t border-[#D8C7AE] pt-6">
        {wishes.map((wish) => (
          <article
            key={wish.id}
            className="border border-[#D8C7AE] bg-[#F4ECE0] p-3.5"
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold text-[#4A3728]">
                {wish.guestName}
              </p>
              <span className="border border-[#C9B292] bg-[#FAF5EC] px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-[#624B38] tabular-nums">
                {ATTENDANCE_LABELS[wish.attendance]}
                {wish.attendance !== "tidak_hadir" ? ` (${wish.pax})` : ""}
              </span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-[#624B38]">
              {wish.message}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}
