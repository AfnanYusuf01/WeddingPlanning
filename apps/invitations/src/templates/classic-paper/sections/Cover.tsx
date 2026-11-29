"use client";

import type { InvitationData } from "@adans/shared";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowDown, MailOpen } from "lucide-react";
import { useState } from "react";
import {
  formatIndonesianDate,
  getCoupleInitials,
} from "@/lib/template-helpers";
import { VintageRule, WaxSealCrest } from "../ornaments";

interface CoverSectionProps {
  data: InvitationData;
  guestName?: string;
  nextSectionHref: string;
}

export function CoverSection({
  data,
  guestName,
  nextSectionHref,
}: CoverSectionProps) {
  const [isEnvelopeOpen, setIsEnvelopeOpen] = useState(false);
  const shouldReduceMotion = useReducedMotion();
  const firstEvent = data.events[0];
  const displayGuest = guestName?.trim() || "Bapak/Ibu/Saudara/i";
  const initials = getCoupleInitials(data.groom.nickName, data.bride.nickName);

  function handleToggleEnvelope() {
    setIsEnvelopeOpen((prev) => !prev);
  }

  return (
    <section
      aria-label="Sampul Undangan"
      className="relative flex min-h-[88dvh] flex-col justify-between bg-[#FAF5EC] px-6 py-10 text-center"
    >
      <div className="space-y-3">
        <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#8B5A2B]">
          The Wedding Of
        </p>
        <VintageRule />
      </div>

      <div className="my-6 space-y-5">
        <div className="space-y-2">
          <h1 className="font-serif text-5xl font-semibold tracking-tight text-[#4A3728]">
            {data.groom.nickName}{" "}
            <span className="font-serif text-4xl font-normal italic text-[#8B5A2B]">
              &amp;
            </span>{" "}
            {data.bride.nickName}
          </h1>
          {firstEvent ? (
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#624B38] tabular-nums">
              {formatIndonesianDate(firstEvent.date)}
            </p>
          ) : null}
        </div>

        <div className="relative mx-auto max-w-sm border border-[#C9B292] bg-[#F4ECE0] p-1.5 shadow-[0_10px_28px_rgba(74,55,40,0.08)]">
          <div className="relative overflow-hidden border border-[#D8C7AE] bg-[#FAF5EC] px-5 py-6">
            <motion.div
              aria-hidden="true"
              animate={
                isEnvelopeOpen
                  ? { opacity: 0.35, y: -12 }
                  : { opacity: 1, y: 0 }
              }
              transition={{ duration: shouldReduceMotion ? 0 : 0.45 }}
              className="pointer-events-none mx-auto mb-4 h-7 w-full border-b border-dashed border-[#C9B292]"
            >
              <svg
                viewBox="0 0 320 28"
                preserveAspectRatio="none"
                className="h-full w-full"
                aria-hidden="true"
                focusable="false"
              >
                <path
                  d="M0 0L160 26L320 0"
                  fill="none"
                  stroke="#C9B292"
                  strokeWidth="1.2"
                />
              </svg>
            </motion.div>

            <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#8B5A2B]">
              Kepada Yth.
            </p>
            <p className="mt-1.5 font-serif text-2xl font-semibold text-[#4A3728]">
              {displayGuest}
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-[#624B38]">
              Dengan memohon berkah dan keridhoan-Nya, kami mengundang Anda
              untuk menjadi saksi hari bahagia kami.
            </p>

            <div className="mt-5 flex flex-col items-center gap-3">
              <button
                type="button"
                onClick={handleToggleEnvelope}
                aria-expanded={isEnvelopeOpen}
                aria-controls="classic-paper-letter"
                className="group inline-flex cursor-pointer flex-col items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B5A2B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF5EC]"
              >
                <span className="transition-transform duration-300 group-hover:scale-105">
                  <WaxSealCrest initials={initials} />
                </span>
                <span className="inline-flex items-center gap-1.5 border border-[#8B5A2B] bg-[#8B5A2B] px-5 py-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#FAF5EC] transition-colors group-hover:bg-[#734820]">
                  <MailOpen className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {isEnvelopeOpen ? "Tutup Amplop" : "Buka Undangan"}
                  </span>
                </span>
              </button>
            </div>

            <AnimatePresence initial={false}>
              {isEnvelopeOpen ? (
                <motion.div
                  id="classic-paper-letter"
                  initial={
                    shouldReduceMotion ? false : { opacity: 0, height: 0 }
                  }
                  animate={{ opacity: 1, height: "auto" }}
                  exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
                  transition={{ duration: shouldReduceMotion ? 0 : 0.45 }}
                  className="mt-6 overflow-hidden border-t border-[#D8C7AE] pt-5"
                >
                  {data.coverImageUrl ? (
                    <div className="mx-auto mb-4 w-44 border border-[#C9B292] bg-[#F4ECE0] p-2">
                      <img
                        src={data.coverImageUrl}
                        alt={`${data.groom.nickName} dan ${data.bride.nickName}`}
                        className="aspect-[3/4] w-full object-cover"
                      />
                    </div>
                  ) : null}
                  <p className="font-serif text-base italic leading-relaxed text-[#4A3728]">
                    Merupakan kehormatan bagi kami apabila Bapak/Ibu/Saudara/i
                    berkenan hadir dan memberikan doa restu.
                  </p>
                  <a
                    href={nextSectionHref}
                    className="mt-4 inline-flex items-center justify-center gap-2 border border-[#4A3728] bg-[#4A3728] px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#FAF5EC] transition-colors hover:bg-[#3A2B1F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B5A2B] focus-visible:ring-offset-2"
                  >
                    <span>Jelajahi Undangan</span>
                    <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>
        </div>
      </div>

      <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#7A624E]">
        Gulir ke bawah untuk detail acara
      </p>
    </section>
  );
}
