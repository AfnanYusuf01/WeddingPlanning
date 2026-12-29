"use client";

import type { InvitationData } from "@adans/shared";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowDown } from "lucide-react";
import { useIsGateClosed } from "@/components/invitation-experience-shell";
import { Tilt3DFrame } from "@/lib/motion-3d";
import {
  formatIndonesianDate,
  getCoupleInitials,
} from "@/lib/template-helpers";
import { LovelisseRibbonCrest, PearlFloralDivider } from "../ornaments";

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
  const reduceMotion = useReducedMotion();
  const gateClosed = useIsGateClosed();
  const firstEvent = data.events[0];
  const displayGuest = guestName?.trim() || "Bapak/Ibu/Saudara/i";
  const initials = getCoupleInitials(data.groom.nickName, data.bride.nickName);

  return (
    <section
      aria-label="Sampul Undangan"
      className="perspective-1200 relative flex min-h-[680px] flex-col justify-between overflow-hidden bg-[#FAF5F2] px-5 py-6 text-center sm:px-6 sm:py-7"
    >
      <div className="relative z-10 space-y-2.5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#7D4E4D]">
          The Wedding Of
        </p>
        <p className="font-script text-4xl text-[#7D4E4D]">
          {gateClosed ? "\u00A0" : initials}
        </p>
        <LovelisseRibbonCrest />
      </div>

      {/* 3D Layered Pearl Blush Arch */}
      <Tilt3DFrame
        intensity={9}
        sheenColor="rgba(200,162,124,0.22)"
        className="relative z-10 my-3.5"
        innerClassName="space-y-3.5 rounded-t-[114px] rounded-b-3xl border border-[#E5D5CB] bg-white/90 px-4 py-4 shadow-[0_24px_48px_-24px_rgba(125,78,77,0.24)]"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-1.5 rounded-t-[108px] rounded-b-2xl border border-[#C8A27C]/40"
        />

        {data.coverImageUrl ? (
          <div
            style={{ transform: "translateZ(26px)" }}
            className="mx-auto w-32 overflow-hidden rounded-t-full border border-[#E5D5CB] bg-[#FAF5F2] p-1.5 shadow-sm sm:w-36"
          >
            <img
              src={data.coverImageUrl}
              alt={`${data.groom.nickName} dan ${data.bride.nickName}`}
              className="aspect-[3/4] w-full rounded-t-full object-cover"
            />
          </div>
        ) : null}

        <div style={{ transform: "translateZ(34px)" }} className="space-y-2">
          <h1 className="font-serif text-5xl font-semibold tracking-tight text-[#2C1E1E]">
            {data.groom.nickName}{" "}
            <span className="font-script text-4xl font-normal text-[#7D4E4D]">
              &amp;
            </span>{" "}
            {data.bride.nickName}
          </h1>
          <PearlFloralDivider />
          {firstEvent ? (
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#6E5352] tabular-nums">
              {formatIndonesianDate(firstEvent.date)}
            </p>
          ) : null}
        </div>
      </Tilt3DFrame>

      <div className="relative z-10 space-y-3">
        <motion.div
          animate={reduceMotion ? undefined : { y: [0, -3, 0] }}
          transition={
            reduceMotion
              ? undefined
              : {
                  duration: 4.5,
                  repeat: Number.POSITIVE_INFINITY,
                  ease: "easeInOut",
                }
          }
          className="mx-auto max-w-xs rounded-3xl border border-[#E5D5CB] bg-[#F3EAE5]/90 px-4 py-3 shadow-xs"
        >
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#7D4E4D]">
            Kepada Yth.
          </p>
          <p className="mt-1.5 font-serif text-xl font-semibold text-[#2C1E1E]">
            {gateClosed ? "\u00A0" : displayGuest}
          </p>
          <p className="mt-1 text-[11px] text-[#6E5352]">
            Tanpa mengurangi rasa hormat, kami mengundang Anda menghadiri momen
            bahagia kami.
          </p>
        </motion.div>

        <a
          href={nextSectionHref}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-[#7D4E4D] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-white transition-transform hover:scale-105 hover:bg-[#663E3D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7D4E4D] focus-visible:ring-offset-2"
        >
          <span>Gulir ke Acara</span>
          <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}
