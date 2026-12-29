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
import { BatikKawungDivider, JavaneseGununganCrest } from "../ornaments";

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
      className="perspective-1200 relative flex min-h-[88dvh] flex-col justify-between overflow-hidden bg-[#EFE9E4] px-5 py-10 text-center sm:px-6"
    >
      <div className="relative z-10 space-y-2.5">
        <JavaneseGununganCrest className="mx-auto h-16 w-14 text-[#3B1F0D]" />
        <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#5A574E]">
          The Wedding Of
        </p>
        <p className="font-script text-3xl text-[#3B1F0D]">
          {gateClosed ? "\u00A0" : initials}
        </p>
        <BatikKawungDivider />
      </div>

      {/* 3D Layered Kraton Gebyok Arch */}
      <Tilt3DFrame
        intensity={9}
        sheenColor="rgba(197,155,95,0.24)"
        className="relative z-10 my-6"
        innerClassName="relative space-y-5 rounded-t-[130px] rounded-b-2xl border-2 border-[#3B1F0D] bg-[#EFE9E4] px-4 py-7 shadow-[0_24px_48px_-24px_rgba(59,31,13,0.34)]"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-2 rounded-t-[122px] rounded-b-xl border border-[#C59B5F]"
        />

        {data.coverImageUrl ? (
          <div
            style={{ transform: "translateZ(26px)" }}
            className="relative z-10 mx-auto w-44 overflow-hidden rounded-t-full border-2 border-[#3B1F0D] bg-[#D8CFC9] p-2 shadow-md sm:w-48"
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
          <h1 className="font-serif text-4xl font-semibold tracking-tight text-[#3B1F0D] sm:text-5xl">
            {data.groom.nickName}{" "}
            <span className="font-script text-3xl font-normal text-[#8E6A34] sm:text-4xl">
              &amp;
            </span>{" "}
            {data.bride.nickName}
          </h1>
          {firstEvent ? (
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#5A574E] tabular-nums">
              {formatIndonesianDate(firstEvent.date)}
            </p>
          ) : null}
        </div>
      </Tilt3DFrame>

      <div className="relative z-10 space-y-5">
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
          className="mx-auto max-w-xs rounded-2xl border border-[#3B1F0D]/40 bg-[#D8CFC9]/75 px-5 py-4 shadow-sm"
        >
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#5A574E]">
            Kepada Yth.
          </p>
          <p className="mt-1.5 font-serif text-xl font-semibold text-[#3B1F0D]">
            {gateClosed ? "\u00A0" : displayGuest}
          </p>
          <p className="mt-1 text-[11px] leading-relaxed text-[#5A574E]">
            Dengan memohon rahmat Tuhan Yang Maha Esa, kami mengundang Anda
            untuk menghadiri hari bahagia kami.
          </p>
        </motion.div>

        <a
          href={nextSectionHref}
          className="inline-flex items-center justify-center gap-2 rounded-full border border-[#C59B5F] bg-[#3B1F0D] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#EFE9E4] transition-transform hover:scale-105 hover:bg-[#522D14] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B1F0D] focus-visible:ring-offset-2"
        >
          <span>Gulir ke Acara</span>
          <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}
