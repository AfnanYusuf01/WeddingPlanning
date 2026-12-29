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
import { GoldenTruntumDivider, RoyalPendopoCrest } from "../ornaments";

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
      className="perspective-1200 relative flex min-h-[680px] flex-col justify-between overflow-hidden bg-[#FAFEFF] px-5 py-6 text-center sm:px-6 sm:py-7"
    >
      <div className="relative z-10 space-y-2.5">
        <RoyalPendopoCrest className="mx-auto h-14 w-20 text-[#9E7B3B]" />
        <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#82622B]">
          The Wedding Of
        </p>
        <p className="font-script text-3xl text-[#1E2A2F]">
          {gateClosed ? "\u00A0" : initials}
        </p>
        <GoldenTruntumDivider />
      </div>

      {/* 3D Royal Pendopo Porcelain Arch */}
      <Tilt3DFrame
        intensity={9}
        sheenColor="rgba(216,187,131,0.28)"
        className="relative z-10 my-3.5"
        innerClassName="relative space-y-3.5 rounded-t-[110px] rounded-b-3xl border border-[#D8BB83] bg-gradient-to-b from-[#FAFEFF] to-[#F0F6F7] px-4 py-4 shadow-[0_24px_48px_-24px_rgba(30,42,47,0.2)]"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-1.5 rounded-t-[104px] rounded-b-2xl border border-[#D8BB83]/50"
        />

        {data.coverImageUrl ? (
          <div
            style={{ transform: "translateZ(26px)" }}
            className="relative z-10 mx-auto w-32 overflow-hidden rounded-t-full border border-[#D8BB83] bg-[#FAFEFF] p-1.5 shadow-md sm:w-36"
          >
            <img
              src={data.coverImageUrl}
              alt={`${data.groom.nickName} dan ${data.bride.nickName}`}
              className="aspect-[3/4] w-full rounded-t-full object-cover"
            />
          </div>
        ) : null}

        <div
          style={{ transform: "translateZ(34px)" }}
          className="relative z-10 space-y-2"
        >
          <h1 className="font-serif text-4xl font-semibold tracking-tight text-[#1E2A2F] sm:text-5xl">
            {data.groom.nickName}{" "}
            <span className="font-script text-3xl font-normal text-[#9E7B3B] sm:text-4xl">
              &amp;
            </span>{" "}
            {data.bride.nickName}
          </h1>
          {firstEvent ? (
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#5C6F75] tabular-nums">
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
          className="mx-auto max-w-xs rounded-2xl border border-[#D8BB83]/70 bg-[#F0F6F7] px-4 py-3 shadow-xs"
        >
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#82622B]">
            Kepada Yth.
          </p>
          <p className="mt-1.5 font-serif text-xl font-semibold text-[#1E2A2F]">
            {gateClosed ? "\u00A0" : displayGuest}
          </p>
          <p className="mt-1 text-[11px] leading-relaxed text-[#5C6F75]">
            Merupakan kehormatan bagi kami apabila Anda berkenan hadir dan
            memberikan doa restu pada hari bahagia kami.
          </p>
        </motion.div>

        <a
          href={nextSectionHref}
          className="inline-flex items-center justify-center gap-2 rounded-full border border-[#D8BB83] bg-[#1E2A2F] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#FAFEFF] transition-transform hover:scale-105 hover:bg-[#2E3F46] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E2A2F] focus-visible:ring-offset-2"
        >
          <span>Gulir ke Acara</span>
          <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}
