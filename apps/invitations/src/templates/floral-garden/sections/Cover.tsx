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
import { BotanicalCornerSprig, BotanicalLeafDivider } from "../ornaments";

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
      className="perspective-1200 relative flex min-h-[680px] flex-col justify-between overflow-hidden bg-[#F7FAF8] px-5 py-6 text-center sm:px-6 sm:py-7"
    >
      <div style={{ transform: "translateZ(36px)" }}>
        <BotanicalCornerSprig position="top-left" />
        <BotanicalCornerSprig position="top-right" />
      </div>

      <div className="relative z-10 space-y-3">
        <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#2D5A47]">
          The Wedding Of
        </p>
        <p className="font-script text-4xl text-[#2D5A47]">
          {gateClosed ? "\u00A0" : initials}
        </p>
        <BotanicalLeafDivider />
      </div>

      {/* 3D Layered Botanical Arch */}
      <Tilt3DFrame
        intensity={9}
        sheenColor="rgba(45,90,71,0.18)"
        className="relative z-10 my-3.5"
        innerClassName="space-y-3.5 rounded-t-[110px] rounded-b-3xl border border-[#C4D9CB] bg-white/80 px-4 py-4 shadow-[0_24px_48px_-26px_rgba(45,90,71,0.28)]"
      >
        {data.coverImageUrl ? (
          <div
            style={{ transform: "translateZ(26px)" }}
            className="mx-auto w-32 overflow-hidden rounded-t-full border border-[#C4D9CB] bg-white p-1.5 shadow-md sm:w-36"
          >
            <img
              src={data.coverImageUrl}
              alt={`${data.groom.nickName} dan ${data.bride.nickName}`}
              className="aspect-[3/4] w-full rounded-t-full object-cover"
            />
          </div>
        ) : null}

        <div style={{ transform: "translateZ(34px)" }} className="space-y-2">
          <h1 className="font-serif text-5xl font-semibold tracking-tight text-[#1B3429]">
            {data.groom.nickName}{" "}
            <span className="font-script text-4xl font-normal text-[#2D5A47]">
              &amp;
            </span>{" "}
            {data.bride.nickName}
          </h1>
          {firstEvent ? (
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#3F5D4F] tabular-nums">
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
          className="mx-auto max-w-xs rounded-t-3xl rounded-b-2xl border border-[#C4D9CB] bg-[#E2EDE6]/85 px-4 py-3 shadow-sm"
        >
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#2D5A47]">
            Kepada Yth.
          </p>
          <p className="mt-1.5 font-serif text-xl font-semibold text-[#1B3429]">
            {gateClosed ? "\u00A0" : displayGuest}
          </p>
          <p className="mt-1 text-[11px] text-[#3F5D4F]">
            Dengan penuh sukacita, kami mengundang Anda untuk menghadiri hari
            istimewa kami.
          </p>
        </motion.div>

        <a
          href={nextSectionHref}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-[#2D5A47] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-white transition-transform hover:scale-105 hover:bg-[#234738] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D5A47] focus-visible:ring-offset-2"
        >
          <span>Gulir ke Acara</span>
          <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}
