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
import {
  CrimsonRoseDivider,
  GothicCathedralArchCrest,
  GothicCornerTracery,
} from "../ornaments";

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
      className="perspective-1200 relative flex min-h-[680px] flex-col justify-between overflow-hidden bg-[radial-gradient(circle_at_top,_rgba(158,42,59,0.22),_transparent_56%),linear-gradient(180deg,_#141115_0%,_#1D181F_100%)] px-5 py-6 text-center sm:px-6 sm:py-7"
    >
      <div style={{ transform: "translateZ(30px)" }}>
        <GothicCornerTracery position="top-left" />
        <GothicCornerTracery position="top-right" />
      </div>

      <div className="relative z-10 space-y-2.5">
        <GothicCathedralArchCrest />
        <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#D68F86]">
          The Wedding Of
        </p>
        <p className="font-script text-4xl text-[#F4ECEB]">
          {gateClosed ? "\u00A0" : initials}
        </p>
        <CrimsonRoseDivider />
      </div>

      {/* 3D Cathedral Lancet Arch Frame */}
      <Tilt3DFrame
        intensity={9}
        sheenColor="rgba(160,90,79,0.28)"
        className="relative z-10 my-3.5"
        innerClassName="relative rounded-t-[114px] rounded-b-2xl border border-[#5C3D47] bg-gradient-to-b from-[#261C24]/95 via-[#1D181F]/95 to-[#141115]/95 p-1.5 shadow-[0_28px_56px_-22px_rgba(0,0,0,0.82)]"
      >
        <div className="space-y-3.5 rounded-t-[108px] rounded-b-xl border border-[#A05A4F]/40 bg-[#141115]/75 px-4 py-4">
          {data.coverImageUrl ? (
            <div
              style={{ transform: "translateZ(26px)" }}
              className="mx-auto w-32 overflow-hidden rounded-t-full border border-[#A05A4F]/65 bg-[#261C24] p-1.5 shadow-[0_14px_30px_rgba(0,0,0,0.55)] sm:w-36"
            >
              <img
                src={data.coverImageUrl}
                alt={`${data.groom.nickName} dan ${data.bride.nickName}`}
                className="aspect-[3/4] w-full rounded-t-full object-cover"
              />
            </div>
          ) : null}

          <div style={{ transform: "translateZ(34px)" }} className="space-y-2">
            <h1 className="font-serif text-5xl font-semibold tracking-tight text-[#F4ECEB]">
              {data.groom.nickName}{" "}
              <span className="font-script text-4xl font-normal text-[#D68F86]">
                &amp;
              </span>{" "}
              {data.bride.nickName}
            </h1>
            {firstEvent ? (
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#C4B2B0] tabular-nums">
                {formatIndonesianDate(firstEvent.date)}
              </p>
            ) : null}
          </div>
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
          className="mx-auto max-w-xs rounded-t-3xl rounded-b-xl border border-[#5C3D47] bg-[#261C24]/92 px-4 py-3 shadow-[0_12px_32px_rgba(0,0,0,0.45)]"
        >
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#D68F86]">
            Kepada Yth.
          </p>
          <p className="mt-1.5 font-serif text-xl font-semibold text-[#F4ECEB]">
            {gateClosed ? "\u00A0" : displayGuest}
          </p>
          <p className="mt-1 text-[11px] leading-relaxed text-[#C4B2B0]">
            Di bawah naungan malam yang penuh kasih, kami mengundang Anda untuk
            menjadi saksi ikrar suci kami.
          </p>
        </motion.div>

        <a
          href={nextSectionHref}
          className="inline-flex items-center justify-center gap-2 rounded-full border border-[#D68F86]/55 bg-[#8B2635] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#F4ECEB] shadow-[0_10px_28px_rgba(139,38,53,0.45)] transition-transform hover:scale-105 hover:bg-[#9E2A3B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D68F86] focus-visible:ring-offset-2 focus-visible:ring-offset-[#141115]"
        >
          <span>Gulir ke Acara</span>
          <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}
